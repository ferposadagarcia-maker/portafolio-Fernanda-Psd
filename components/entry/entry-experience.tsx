"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { entryContent } from "@/lib/content/entry";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import { gsap, useGSAP } from "@/lib/gsap";
import { OpticalSculpture } from "./optical-sculpture";
import styles from "./entry-experience.module.css";

gsap.registerPlugin(useGSAP);

type EntryStatus = "entry" | "opening" | "complete";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function readEntryComplete(): boolean {
  try {
    return window.sessionStorage.getItem(ENTRY_SESSION_KEY) === ENTRY_COMPLETE_VALUE;
  } catch {
    return false;
  }
}

function writeEntryComplete(): void {
  try {
    window.sessionStorage.setItem(ENTRY_SESSION_KEY, ENTRY_COMPLETE_VALUE);
  } catch {
    // Private browsing or blocked storage: the entry still works for this visit.
  }
}

function setEntryState(value: "pending" | "opening" | "revealing" | "complete" | "skip") {
  document.documentElement.dataset.entry = value;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface PointerTween {
  readonly el: HTMLElement | SVGElement;
  readonly xTo: gsap.QuickToFunc;
  readonly yTo: gsap.QuickToFunc;
  readonly rxTo: gsap.QuickToFunc | null;
  readonly ryTo: gsap.QuickToFunc | null;
  readonly strength: number;
}

/**
 * Full-screen organic optics entry experience.
 *
 * The sculpture is built from CSS volumes and SVG, so there is no WebGL or
 * Spline dependency and the visual fallback is the primary implementation.
 * GSAP owns the entry timeline and pointer inertia; Motion owns the rest of
 * the page, so no property is animated by both libraries.
 */
export function EntryExperience() {
  const { locale } = useLanguage();
  const content = entryContent[locale];
  const lenis = useLenis();

  const [status, setStatus] = useState<EntryStatus>("entry");
  const isActive = status !== "complete";

  const rootRef = useRef<HTMLDivElement>(null);
  const sculptureRef = useRef<HTMLSpanElement>(null);
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const openingRef = useRef<gsap.core.Timeline | null>(null);
  const ambientRef = useRef<gsap.core.Animation[]>([]);
  const pointerCleanupRef = useRef<(() => void) | null>(null);
  const hoverCleanupRef = useRef<(() => void) | null>(null);
  const finishedRef = useRef(false);

  /* Session restore. The pre-hydration script already hid the entry for
     returning visitors, so this only needs to update React state. */
  useEffect(() => {
    if (readEntryComplete()) {
      setEntryState("complete");
      setStatus("complete");
      return;
    }

    setEntryState("pending");

    const frame = window.requestAnimationFrame(() => {
      enterButtonRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  /* Native scroll lock while the dialog is active. Lenis is stopped below as
     well; this keeps touch and non-Lenis environments from scrolling behind. */
  useEffect(() => {
    if (!isActive) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("entry-active");

    return () => root.classList.remove("entry-active");
  }, [isActive]);

  /* Lenis can be created after this component mounts, so stopping is tied to
     the context instance rather than to the first render. */
  useEffect(() => {
    if (!isActive || !lenis) {
      return;
    }

    lenis.stop();

    return () => lenis.start();
  }, [isActive, lenis]);

  /* Keep the rest of the document out of the accessibility tree and tab order
     while the entry is a modal. */
  useEffect(() => {
    if (!isActive) {
      return;
    }

    const regions = Array.from(document.querySelectorAll("header, main, footer"));
    regions.forEach((region) => region.setAttribute("inert", ""));

    return () => regions.forEach((region) => region.removeAttribute("inert"));
  }, [isActive]);

  useEffect(() => {
    return () => {
      openingRef.current?.kill();
      openingRef.current = null;
    };
  }, []);

  const stopAmbient = useCallback(() => {
    ambientRef.current.forEach((animation) => animation.kill());
    ambientRef.current = [];

    pointerCleanupRef.current?.();
    pointerCleanupRef.current = null;

    hoverCleanupRef.current?.();
    hoverCleanupRef.current = null;
  }, []);

  const finishEntry = useCallback(() => {
    if (finishedRef.current) {
      return;
    }

    finishedRef.current = true;
    openingRef.current?.kill();
    openingRef.current = null;

    writeEntryComplete();
    setEntryState("complete");
    document.documentElement.classList.remove("entry-active");
    setStatus("complete");
  }, []);

  /* Focus moves to the Hero only after React commits the removal of the dialog
     and its inert cleanup, never while the modal is still present. */
  useEffect(() => {
    if (status !== "complete" || !finishedRef.current) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.getElementById("hero-title")?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [status]);

  const handleSkip = useCallback(() => {
    /* Skip is immediate: the Hero optics must not perform the reveal
       transition after the entry is gone. */
    document.documentElement.classList.add("entry-skip-reveal");
    stopAmbient();
    finishEntry();
  }, [finishEntry, stopAmbient]);

  const handleEnter = useCallback(() => {
    if (status !== "entry" || finishedRef.current) {
      return;
    }

    if (prefersReducedMotion()) {
      document.documentElement.classList.add("entry-skip-reveal");
      stopAmbient();
      finishEntry();
      return;
    }

    const root = rootRef.current;
    const sculpture = sculptureRef.current;

    if (!root || !sculpture) {
      stopAmbient();
      finishEntry();
      return;
    }

    stopAmbient();
    setStatus("opening");
    setEntryState("opening");

    const q = gsap.utils.selector(root);
    const paper = q("[data-entry-paper]")[0] as HTMLElement | undefined;
    const blades = q("[data-blade]");
    const waves = q("[data-wave]");
    const blobs = q("[data-blob]");
    const depthLayers = q("[data-depth]");
    const glassShards = q("[data-glass-shard]");
    const ringPlanes = q("[data-ring-plane]");
    const cta = q("[data-cta]");
    const hoverLight = q("[data-hover-glow], [data-hover-rim], [data-hover-spec]");

    /* The pointer tilt leaves a small residual offset; clear it before the
       timeline separates the planes in deliberate directions. */
    gsap.set(depthLayers, { x: 0, y: 0 });

    const timeline = gsap.timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: finishEntry,
    });

    openingRef.current = timeline;

    timeline
      .to(
        q("[data-entry-ui]"),
        {
          opacity: 0,
          y: -8,
          duration: 0.3,
          stagger: 0.03,
          ease: "power2.in",
        },
        0
      )
      .to(
        cta,
        { opacity: 0, y: 7, duration: 0.22, ease: "power2.in" },
        0
      )
      /* The glass answers the click with a short contraction before the
         whole body opens outward. */
      .to(
        sculpture,
        { scale: 0.968, duration: 0.16, ease: "power2.in" },
        0
      )
      .to(
        sculpture,
        {
          x: 0,
          y: -6,
          rotationX: 0,
          rotationY: 0,
          scale: 1.06,
          duration: 1.12,
          ease: "power2.inOut",
        },
        0.12
      )
      .to(
        blades,
        {
          y: -44,
          opacity: 0.14,
          duration: 0.66,
          stagger: { each: 0.02, from: "random" },
          ease: "power3.in",
        },
        0
      )
      .to(
        q("[data-pupil]"),
        {
          scale: 0.12,
          opacity: 0,
          svgOrigin: "250 250",
          duration: 0.55,
          ease: "power3.in",
        },
        0
      )
      .to(
        q("[data-core]"),
        { scale: 1.12, svgOrigin: "250 250", duration: 0.85 },
        0
      )
      .to(
        q("[data-ring-spin]"),
        {
          rotation: "+=20",
          scale: 1.14,
          svgOrigin: "250 250",
          duration: 1.1,
        },
        0.05
      )
      .to(
        q("[data-ring-spin-reverse]"),
        {
          rotation: "-=14",
          scale: 0.94,
          svgOrigin: "250 250",
          duration: 1.1,
        },
        0.05
      )
      .to(
        ringPlanes,
        {
          x: (index: number) => [-12, 4, 14][index] ?? 0,
          y: (index: number) => [-8, 10, 5][index] ?? 0,
          scale: (index: number) => 1 + index * 0.025,
          duration: 1.05,
          ease: "power2.inOut",
        },
        0.05
      )
      .to(
        q("[data-ticks]"),
        {
          scale: 1.22,
          opacity: 0.18,
          svgOrigin: "250 250",
          duration: 1.05,
        },
        0.05
      )
      .to(
        waves,
        {
          scale: 2.5,
          opacity: 0,
          duration: 1.05,
          stagger: 0.08,
          svgOrigin: "250 250",
          ease: "power2.out",
        },
        0.1
      )
      .to(
        glassShards,
        {
          x: (index: number) => (index % 2 === 0 ? 16 : -13),
          y: (index: number) => (index % 2 === 0 ? -11 : 13),
          rotation: (index: number) => (index % 2 === 0 ? 4 : -5),
          scale: 1.08,
          opacity: 0.08,
          duration: 1.06,
          stagger: 0.04,
          ease: "power2.out",
        },
        0.08
      )
      .to(blobs, { scale: 1.14, opacity: 0.3, duration: 1.1 }, 0.1)
      .to(q("[data-reflection]"), { opacity: 0, duration: 0.35 }, 0)
      .to(hoverLight, { opacity: 0, duration: 0.24 }, 0)
      .to(
        q("[data-flash]"),
        { opacity: 1, scale: 1.45, duration: 0.32, ease: "power2.out" },
        0.45
      )
      .to(
        q("[data-flash]"),
        { opacity: 0, scale: 2.9, duration: 0.75, ease: "power2.in" },
        0.77
      )
      .to(
        sculpture,
        { opacity: 0, scale: 1.16, duration: 0.5, ease: "power2.in" },
        0.9
      )
      .call(() => setEntryState("revealing"), undefined, 0.92);

    if (paper) {
      timeline.to(
        paper,
        { "--entry-open": "160vmax", duration: 1.1, ease: "power3.inOut" },
        0.25
      );
    }
  }, [finishEntry, status, stopAmbient]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleSkip();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const root = rootRef.current;
      if (!root) {
        return;
      }

      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [handleSkip]
  );

  useGSAP(
    () => {
      const root = rootRef.current;
      const sculpture = sculptureRef.current;

      if (!root || !sculpture || prefersReducedMotion() || readEntryComplete()) {
        return;
      }

      const q = gsap.utils.selector(root);
      const ambient: gsap.core.Animation[] = [];

      const intro = gsap.fromTo(
        sculpture,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 1.05, delay: 0.08, ease: "power3.out" }
      );
      ambient.push(intro);

      ambient.push(
        gsap.from(q("[data-entry-ui]"), {
          opacity: 0,
          y: 10,
          duration: 0.85,
          stagger: 0.08,
          delay: 0.14,
          ease: "power2.out",
        })
      );

      ambient.push(
        gsap.to(q("[data-ring-spin]"), {
          rotation: 360,
          svgOrigin: "250 250",
          duration: 180,
          repeat: -1,
          ease: "none",
        })
      );

      ambient.push(
        gsap.to(q("[data-ring-spin-reverse]"), {
          rotation: -360,
          svgOrigin: "250 250",
          duration: 150,
          repeat: -1,
          ease: "none",
        })
      );

      ambient.push(
        gsap.to(q("[data-ticks]"), {
          rotation: 360,
          svgOrigin: "250 250",
          duration: 240,
          repeat: -1,
          ease: "none",
        })
      );

      ambient.push(
        gsap.to(q("[data-blade-sway]"), {
          rotation: 1.4,
          svgOrigin: "250 250",
          duration: 7,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      q("[data-wave]").forEach((wave, index) => {
        ambient.push(
          gsap.fromTo(
            wave,
            { scale: 0.86, opacity: 0.3 },
            {
              scale: 1.34,
              opacity: 0,
              svgOrigin: "250 250",
              duration: 7.5,
              delay: index * 2.4,
              repeat: -1,
              ease: "sine.out",
            }
          )
        );
      });

      ambient.push(
        gsap.to(q("[data-core-glow]"), {
          opacity: 0.52,
          scale: 1.07,
          svgOrigin: "250 250",
          duration: 3.5,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      ambient.push(
        gsap.to(q("[data-reflection]"), {
          opacity: 0.46,
          duration: 4,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      ambient.push(
        gsap.to(q("[data-caustic]"), {
          opacity: 0.56,
          duration: 12,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      /* Nearly imperceptible glass drift: a fraction of a degree over a long
         cycle, independent from the hover shard offsets. */
      ambient.push(
        gsap.to(q("[data-glass-sway]"), {
          rotation: 0.7,
          svgOrigin: "250 250",
          duration: 16,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      ambient.push(
        gsap.to(q('[data-blob="back"]'), {
          rotation: "+=6",
          scale: 1.04,
          duration: 9,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      ambient.push(
        gsap.to(q('[data-blob="front"]'), {
          rotation: "-=5",
          scale: 1.03,
          duration: 11,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        })
      );

      ambientRef.current = ambient;

      /* Hover / focus response. These use dedicated elements on top of the
         sculpture, so the ambient opacity tweens and the interaction tweens
         never write the same property. */
      const enterButton = enterButtonRef.current;
      const hoverGlow = q("[data-hover-glow]");
      const hoverRim = q("[data-hover-rim]");
      const hoverSpec = q("[data-hover-spec]");
      const hoverShards = q("[data-hover-shard]");

      const glowOpacity = gsap.quickTo(hoverGlow, "opacity", {
        duration: 0.55,
        ease: "power2.out",
      });
      const glowScale = gsap.quickTo(hoverGlow, "scale", {
        duration: 0.9,
        ease: "power2.out",
      });
      const rimOpacity = gsap.quickTo(hoverRim, "opacity", {
        duration: 0.55,
        ease: "power2.out",
      });
      const specOpacity = gsap.quickTo(hoverSpec, "opacity", {
        duration: 0.6,
        ease: "power2.out",
      });

      const shardTweens = hoverShards.map((shard, index) => ({
        x: gsap.quickTo(shard, "x", { duration: 0.75, ease: "power2.out" }),
        y: gsap.quickTo(shard, "y", { duration: 0.75, ease: "power2.out" }),
        rotation: gsap.quickTo(shard, "rotation", {
          duration: 0.8,
          ease: "power2.out",
        }),
        direction: index % 2 === 0 ? 1 : -1,
      }));

      const setHovered = (active: boolean) => {
        glowOpacity(active ? 0.34 : 0);
        glowScale(active ? 1.04 : 1);
        rimOpacity(active ? 0.4 : 0);
        specOpacity(active ? 0.4 : 0.12);

        shardTweens.forEach((shard) => {
          shard.x(active ? shard.direction * 3.2 : 0);
          shard.y(active ? -2.1 : 0);
          shard.rotation(active ? shard.direction * 0.55 : 0);
        });
      };

      const handleHoverEnter = () => setHovered(true);
      const handleHoverLeave = () => setHovered(false);
      const handleFocus = () => setHovered(true);
      const handleBlur = () => setHovered(false);

      const hasFinePointer =
        window.matchMedia("(pointer: fine)").matches &&
        !window.matchMedia("(any-pointer: coarse)").matches;

      if (hasFinePointer) {
        enterButton?.addEventListener("pointerenter", handleHoverEnter);
        enterButton?.addEventListener("pointerleave", handleHoverLeave);
      }

      enterButton?.addEventListener("focus", handleFocus);
      enterButton?.addEventListener("blur", handleBlur);

      hoverCleanupRef.current = () => {
        if (hasFinePointer) {
          enterButton?.removeEventListener("pointerenter", handleHoverEnter);
          enterButton?.removeEventListener("pointerleave", handleHoverLeave);
        }

        enterButton?.removeEventListener("focus", handleFocus);
        enterButton?.removeEventListener("blur", handleBlur);

        [glowOpacity, glowScale, rimOpacity, specOpacity].forEach((tween) =>
          tween.tween.kill()
        );
        shardTweens.forEach((shard) => {
          shard.x.tween.kill();
          shard.y.tween.kill();
          shard.rotation.tween.kill();
        });
      };

      if (!hasFinePointer) {
        return () => {
          pointerCleanupRef.current?.();
          pointerCleanupRef.current = null;
          hoverCleanupRef.current?.();
          hoverCleanupRef.current = null;
          ambientRef.current = [];
        };
      }

      const layers: PointerTween[] = [
        {
          el: sculpture,
          xTo: gsap.quickTo(sculpture, "x", { duration: 0.7, ease: "power3.out" }),
          yTo: gsap.quickTo(sculpture, "y", { duration: 0.7, ease: "power3.out" }),
          rxTo: gsap.quickTo(sculpture, "rotationX", {
            duration: 0.8,
            ease: "power3.out",
          }),
          ryTo: gsap.quickTo(sculpture, "rotationY", {
            duration: 0.8,
            ease: "power3.out",
          }),
          strength: 7,
        },
        ...Array.from(
          root.querySelectorAll<HTMLElement | SVGElement>("[data-depth]")
        ).map((element) => {
          const depth = Number.parseFloat(element.getAttribute("data-depth") ?? "0.15");

          return {
            el: element,
            xTo: gsap.quickTo(element, "x", {
              duration: 0.65,
              ease: "power3.out",
            }),
            yTo: gsap.quickTo(element, "y", {
              duration: 0.65,
              ease: "power3.out",
            }),
            rxTo: null,
            ryTo: null,
            strength: (Number.isFinite(depth) ? depth : 0.15) * 18,
          } satisfies PointerTween;
        }),
      ];

      const handlePointerMove = (event: PointerEvent) => {
        const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
        const normalizedY = (event.clientY / window.innerHeight) * 2 - 1;

        layers.forEach((layer) => {
          layer.xTo(normalizedX * layer.strength);
          layer.yTo(normalizedY * layer.strength);
          layer.rxTo?.(-normalizedY * 2.6);
          layer.ryTo?.(normalizedX * 3.4);
        });
      };

      const handlePointerLeave = () => {
        layers.forEach((layer) => {
          layer.xTo(0);
          layer.yTo(0);
          layer.rxTo?.(0);
          layer.ryTo?.(0);
        });
      };

      root.addEventListener("pointermove", handlePointerMove, { passive: true });
      root.addEventListener("pointerleave", handlePointerLeave);

      pointerCleanupRef.current = () => {
        root.removeEventListener("pointermove", handlePointerMove);
        root.removeEventListener("pointerleave", handlePointerLeave);

        layers.forEach((layer) => {
          layer.xTo.tween.kill();
          layer.yTo.tween.kill();
          layer.rxTo?.tween.kill();
          layer.ryTo?.tween.kill();
        });
      };

      return () => {
        pointerCleanupRef.current?.();
        pointerCleanupRef.current = null;
        hoverCleanupRef.current?.();
        hoverCleanupRef.current = null;
        ambientRef.current = [];
      };
    },
    { scope: rootRef }
  );

  if (!isActive) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      data-entry-root=""
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-title"
      aria-busy={status === "opening"}
      data-status={status}
      className={styles.root}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.paper} data-entry-paper="" aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.frame} data-entry-ui="" aria-hidden="true" />

        <div className={styles.topbar} data-entry-ui="">
          <span className={styles.kicker}>{content.kicker}</span>
          <span className={styles.rail}>{content.rail}</span>
          <div className={styles.topActions}>
            <LocaleSwitch />
            <button type="button" className={styles.skip} onClick={handleSkip}>
              {content.skip}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>

        <div className={styles.stage}>
          <h1 id="entry-title" className={styles.title} data-entry-ui="">
            <span className={styles.titleLine}>{content.title[0]}</span>
            <span className={`${styles.titleLine} ${styles.titleAccent}`}>
              {content.title[1]}
            </span>
          </h1>

          {/* The sculpture itself is the entry control: one real button, one
              wide surface, with the label integrated near the optical core. */}
          <button
            ref={enterButtonRef}
            type="button"
            className={styles.enterSculpture}
            data-entry-sculpture=""
            data-enter-trigger=""
            data-cursor-label={content.cursor}
            aria-label={`${content.enter} — ${content.hint}`}
            onClick={handleEnter}
          >
            <span ref={sculptureRef} className={styles.sculpture}>
              <OpticalSculpture />
            </span>

            <span className={styles.cta} data-cta="" aria-hidden="true">
              <span className={styles.ctaLabel}>{content.enter}</span>
              <span className={styles.ctaRule} />
              <span className={styles.ctaHint}>{content.hint}</span>
            </span>
          </button>
        </div>

        <div className={styles.bottom} data-entry-ui="">
          <div className={styles.footer}>
            <span>{content.footerLeft}</span>
            <span className={styles.footerCenter}>{content.footerCenter}</span>
            <span>{content.footerRight}</span>
          </div>
        </div>
      </div>

      <div className={styles.flash} data-entry-flash="" aria-hidden="true" />

      <noscript>
        <style>{`[data-entry-root]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

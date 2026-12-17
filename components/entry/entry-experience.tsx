"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { entryContent } from "@/lib/content/entry";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import { gsap } from "@/lib/gsap";
import { DarkroomLamp } from "./darkroom-lamp";
import { FogCanvas } from "./fog-canvas";
import type { FluidReveal } from "./fluid-canvas";
import { PullChain } from "./pull-chain";
import styles from "./entry-experience.module.css";

const loadFluidCanvas = () => import("./fluid-canvas");

/* El líquido WebGL solo se descarga en la primera visita, cuando el entry está activo. */
const FluidCanvas = dynamic(() => loadFluidCanvas().then((module) => module.FluidCanvas), {
  ssr: false,
  loading: () => <div className={styles.fluidPending} aria-hidden="true" />,
});

const PULL_HINT_DELAY_MS = 1200;
const STIR_HINT_DELAY_MS = 1000;
const DEVELOP_DELAY_MS = 8000;
const REVEAL_SECONDS = 1.8;
const RIPPLE_FILTER_ID = "entry-ripple";
const RIPPLE_PEAK_SCALE = 34;
const REVEAL_FALLBACK_MS = 2400;
const REDUCED_EXIT_MS = 300;
const COVERAGE_DONE = 0.6;
const COVERAGE_LATE = 0.35;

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
    // Storage can be blocked; the entry still works for this visit.
  }
}

export function EntryExperience() {
  const { locale } = useLanguage();
  const content = entryContent[locale];
  const lenis = useLenis();
  const prefersReducedMotion = useReducedMotion();

  /* Nothing is rendered on the server: returning visitors must not download the
     entry assets, and the inline bootstrap already locked the page for first visits. */
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [pullHintVisible, setPullHintVisible] = useState(false);
  const [stirHintVisible, setStirHintVisible] = useState(false);
  const [developVisible, setDevelopVisible] = useState(false);
  const [revealing, setRevealing] = useState(false);
  /* Si el dispositivo no soporta WebGL2 se usa la niebla 2D de antes. */
  const [fluidSupported, setFluidSupported] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const pullHintTimerRef = useRef<number | null>(null);
  const stirHintTimerRef = useRef<number | null>(null);
  const developTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const reducedExitRef = useRef<number | null>(null);
  const veilTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const curtainTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const revealTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastPointerRef = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const exitRef = useRef(false);
  const lampOnRef = useRef(false);
  const revealStartedRef = useRef(false);
  const coverageRef = useRef(0);
  const fluidRevealRef = useRef<FluidReveal>({ progress: 0, x: 0, y: 0 });
  const rippleRef = useRef<SVGFEDisplacementMapElement>(null);
  const rippleNoiseRef = useRef<SVGFETurbulenceElement>(null);

  const clearAllTimers = useCallback(() => {
    for (const timer of [
      pullHintTimerRef,
      stirHintTimerRef,
      developTimerRef,
      revealTimerRef,
      reducedExitRef,
    ]) {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    }
  }, []);

  useEffect(() => {
    setActive(!readEntryComplete());
    setMounted(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (active) {
      root.dataset.entry = "pending";
      root.classList.add("entry-active");
      return () => root.classList.remove("entry-active");
    }

    if (mounted) {
      root.dataset.entry = "complete";
      root.classList.remove("entry-active");
    }
  }, [active, mounted]);

  useEffect(() => {
    if (active) {
      void loadFluidCanvas();
    }
  }, [active]);

  useEffect(() => {
    if (!active || !lenis) {
      return;
    }

    lenis.stop();
    return () => lenis.start();
  }, [active, lenis]);

  /* Keep the rest of the document out of the tab order while the entry is a modal. */
  useEffect(() => {
    if (!active) {
      return;
    }

    const regions = Array.from(document.querySelectorAll("header, main, footer"));
    regions.forEach((region) => region.setAttribute("inert", ""));

    return () => regions.forEach((region) => region.removeAttribute("inert"));
  }, [active]);

  useEffect(() => {
    if (active) {
      rootRef.current
        ?.querySelector<HTMLButtonElement>("[data-entry-chain]")
        ?.focus({ preventScroll: true });
    }
  }, [active]);

  /* The fog opens from the last place the visitor pointed, keyboard users get center. */
  useEffect(() => {
    if (!active) {
      return;
    }

    const trackPointer = (event: PointerEvent) => {
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", trackPointer, { passive: true });
    return () => window.removeEventListener("pointermove", trackPointer);
  }, [active]);

  useEffect(
    () => () => {
      clearAllTimers();
      revealTimelineRef.current?.kill();
      veilTweenRef.current?.kill();
      curtainTweenRef.current?.kill();
    },
    [clearAllTimers]
  );

  const clearRipple = useCallback(() => {
    const hero = document.getElementById("hero");
    if (hero) {
      gsap.killTweensOf(hero);
      hero.style.removeProperty("filter");
    }
  }, []);

  const finish = useCallback(
    (revealed = false) => {
      if (exitRef.current) {
        return;
      }

      exitRef.current = true;
      writeEntryComplete();
      clearAllTimers();
      revealTimelineRef.current?.kill();
      veilTweenRef.current?.kill();
      curtainTweenRef.current?.kill();
      /* El filtro vive dentro del entry: quitarlo antes de desmontar o el Hero desaparece. */
      clearRipple();

      document.documentElement.dataset.entry = "complete";
      document.documentElement.dataset.entryReveal = revealed ? "revealed" : "skipped";
      document.documentElement.classList.remove("entry-active");
      setActive(false);
    },
    [clearAllTimers, clearRipple]
  );

  useEffect(() => {
    if (!active) {
      return;
    }

    pullHintTimerRef.current = window.setTimeout(
      () => setPullHintVisible(true),
      PULL_HINT_DELAY_MS
    );

    return () => {
      if (pullHintTimerRef.current !== null) {
        window.clearTimeout(pullHintTimerRef.current);
        pullHintTimerRef.current = null;
      }
    };
  }, [active]);

  useEffect(() => {
    if (!active || !lampOn || prefersReducedMotion) {
      return;
    }

    if (veilRef.current) {
      veilTweenRef.current?.kill();
      veilTweenRef.current = gsap.fromTo(
        veilRef.current,
        { opacity: 0 },
        {
          opacity: 0.35,
          duration: 0.9,
          ease: "power2.out",
        }
      );
    }

    if (curtainRef.current) {
      curtainTweenRef.current?.kill();
      curtainTweenRef.current = gsap.to(curtainRef.current, {
        opacity: 0,
        duration: 0.9,
        ease: "power2.out",
      });
    }
  }, [active, lampOn, prefersReducedMotion]);

  const startReveal = useCallback(() => {
    if (exitRef.current || revealStartedRef.current || !lampOnRef.current || prefersReducedMotion) {
      return;
    }

    revealStartedRef.current = true;
    clearAllTimers();
    veilTweenRef.current?.kill();
    curtainTweenRef.current?.kill();

    const width = window.innerWidth;
    const height = window.innerHeight;
    const origin = lastPointerRef.current ?? { x: width / 2, y: height / 2 };
    const maxRadius =
      Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y)) + 48;

    const root = rootRef.current;
    const fog = root?.querySelector<HTMLCanvasElement>("[data-entry-fog]");
    const rig = root?.querySelector<HTMLElement>("[data-entry-rig]");
    const curtain = curtainRef.current;
    const veil = veilRef.current;

    if (fog) {
      gsap.set(fog, {
        "--fog-x": `${origin.x}px`,
        "--fog-y": `${origin.y}px`,
      });
    }

    setRevealing(true);

    /* One timeline keeps the layers continuous: fog, rig, veil, then the Hero. */
    const timeline = gsap.timeline({ onComplete: () => finish(true) });
    revealTimelineRef.current = timeline;

    const fluid = fog?.dataset.entryFog === "fluid";

    if (fluid) {
      /* El químico se derrama desde el último punto y revela lo que falta. */
      const reveal = fluidRevealRef.current;
      reveal.x = origin.x;
      reveal.y = origin.y;
      timeline.fromTo(
        reveal,
        { progress: 0 },
        { progress: 1, duration: REVEAL_SECONDS * 0.72, ease: "power1.inOut" },
        0
      );
    } else if (fog) {
      timeline.fromTo(
        fog,
        { "--fog-radius": "0px" },
        {
          "--fog-radius": `${maxRadius}px`,
          duration: REVEAL_SECONDS * 0.56,
          ease: "power2.inOut",
        },
        0
      );
    }

    /* La copia ondula bajo el líquido y se asienta, como al sacarla de la charola. */
    const hero = document.getElementById("hero");
    const ripple = rippleRef.current;
    const rippleNoise = rippleNoiseRef.current;
    if (fluid && hero && ripple && rippleNoise) {
      hero.style.filter = `url(#${RIPPLE_FILTER_ID})`;
      timeline.fromTo(
        ripple,
        { attr: { scale: 0 } },
        { attr: { scale: RIPPLE_PEAK_SCALE }, duration: REVEAL_SECONDS * 0.2, ease: "power2.out" },
        0
      );
      timeline.to(
        ripple,
        { attr: { scale: 0 }, duration: REVEAL_SECONDS * 0.75, ease: "power2.out" },
        REVEAL_SECONDS * 0.2
      );
      timeline.fromTo(
        rippleNoise,
        { attr: { baseFrequency: "0.006 0.014" } },
        { attr: { baseFrequency: "0.012 0.024" }, duration: REVEAL_SECONDS * 0.95, ease: "none" },
        0
      );
      timeline.call(clearRipple, undefined, REVEAL_SECONDS * 0.95);
    }

    if (curtain) {
      timeline.to(curtain, { opacity: 0, duration: 0.45, ease: "power2.out" }, 0);
    }

    if (rig) {
      timeline.to(
        rig,
        {
          y: -12,
          opacity: 0,
          duration: REVEAL_SECONDS * 0.5,
          ease: "power2.inOut",
        },
        REVEAL_SECONDS * 0.25
      );
    }

    if (veil) {
      timeline.to(
        veil,
        {
          opacity: 0,
          duration: REVEAL_SECONDS * 0.5,
          ease: "power2.inOut",
        },
        REVEAL_SECONDS * 0.5
      );
    }

    /* A hidden or throttled tab may not run rAF; never trap the visitor inside. */
    revealTimerRef.current = window.setTimeout(() => finish(true), REVEAL_FALLBACK_MS);
  }, [clearAllTimers, clearRipple, finish, prefersReducedMotion]);

  const handlePull = useCallback(() => {
    if (exitRef.current || lampOnRef.current) {
      return;
    }

    lampOnRef.current = true;
    setLampOn(true);

    /* Reduced motion: no flicker, no fog — just a short opacity fade to the Hero. */
    if (prefersReducedMotion) {
      setRevealing(true);
      if (rootRef.current) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: REDUCED_EXIT_MS / 1000,
          ease: "none",
        });
      }
      reducedExitRef.current = window.setTimeout(() => finish(true), REDUCED_EXIT_MS);
      return;
    }

    stirHintTimerRef.current = window.setTimeout(
      () => setStirHintVisible(true),
      STIR_HINT_DELAY_MS
    );

    developTimerRef.current = window.setTimeout(() => {
      if (exitRef.current || revealStartedRef.current) {
        return;
      }
      if (coverageRef.current >= COVERAGE_LATE) {
        startReveal();
      } else {
        setDevelopVisible(true);
      }
    }, DEVELOP_DELAY_MS);
  }, [finish, prefersReducedMotion, startReveal]);

  const handleFluidUnsupported = useCallback(() => setFluidSupported(false), []);

  const handleCoverage = useCallback(
    (coverage: number) => {
      coverageRef.current = coverage;
      if (coverage >= COVERAGE_DONE) {
        startReveal();
      }
    },
    [startReveal]
  );

  /* Focus moves to the Hero only after React commits the dialog removal. */
  useEffect(() => {
    if (active || !mounted || !exitRef.current) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    /* The removed dialog releases focus asynchronously; retry until the Hero
       is focusable, which also covers reduced-motion style flush timing. */
    const hero = document.getElementById("hero-title");
    let attempts = 0;
    let focusTimer = 0;

    const focusHero = () => {
      hero?.focus({ preventScroll: true });
      if (hero && document.activeElement !== hero && attempts < 6) {
        attempts += 1;
        focusTimer = window.setTimeout(focusHero, 50);
      }
    };

    focusTimer = window.setTimeout(focusHero, 0);

    return () => window.clearTimeout(focusTimer);
  }, [active, mounted]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const root = rootRef.current;
      if (!root) {
        return;
      }

      const buttons = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button:not([disabled])")
      );
      if (buttons.length === 0) {
        return;
      }

      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const current = document.activeElement;

      if (!root.contains(current)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [finish]
  );

  if (!mounted || !active) {
    return null;
  }

  const fogVisible = lampOn && !prefersReducedMotion;

  return (
    <div
      ref={rootRef}
      data-entry-root=""
      data-lamp-on={lampOn ? "true" : "false"}
      data-revealing={revealing ? "true" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={content.dialogLabel}
      aria-describedby={fogVisible && stirHintVisible ? "entry-stir-hint" : undefined}
      className={styles.root}
      onKeyDown={handleKeyDown}
    >
      <div ref={curtainRef} className={styles.curtain} aria-hidden="true" />

      {fogVisible &&
        (fluidSupported ? (
          <FluidCanvas
            fading={revealing}
            revealRef={fluidRevealRef}
            onCoverage={handleCoverage}
            onUnsupported={handleFluidUnsupported}
          />
        ) : (
          <FogCanvas fading={revealing} onCoverage={handleCoverage} />
        ))}

      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <filter
          id={RIPPLE_FILTER_ID}
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            ref={rippleNoiseRef}
            type="fractalNoise"
            baseFrequency="0.006 0.014"
            numOctaves={2}
            seed={7}
            result="noise"
          />
          <feDisplacementMap
            ref={rippleRef}
            in="SourceGraphic"
            in2="noise"
            scale={0}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <div ref={veilRef} className={styles.veil} aria-hidden="true" />
      <div className={styles.vignette} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />

      <div data-entry-rig="" className={styles.rig}>
        <div className={styles.lampSlot}>
          <DarkroomLamp
            on={lampOn}
            label={content.lampLabel}
            reducedMotion={prefersReducedMotion}
          />
        </div>
        <div className={styles.chainSlot}>
          <PullChain
            label={content.chainLabel}
            hint={content.pullHint}
            hintVisible={pullHintVisible && !lampOn}
            on={lampOn}
            reducedMotion={prefersReducedMotion}
            onPull={handlePull}
          />
        </div>
      </div>

      {fogVisible && (
        <p
          id="entry-stir-hint"
          className={styles.stirHint}
          data-visible={stirHintVisible && !developVisible ? "true" : undefined}
        >
          {content.stirHint}
        </p>
      )}

      {fogVisible && (
        <button
          type="button"
          className={styles.develop}
          data-visible={developVisible ? "true" : undefined}
          onClick={startReveal}
        >
          {content.develop}
        </button>
      )}

      <button type="button" className={styles.skip} onClick={() => finish()}>
        {content.skip}
      </button>

      <p className="sr-only" role="status" aria-live="polite">
        {lampOn ? content.lampOn : ""}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {revealing ? content.revealed : ""}
      </p>
    </div>
  );
}

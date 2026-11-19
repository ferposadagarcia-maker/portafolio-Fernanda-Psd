"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { entryContent } from "@/lib/content/entry";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import { gsap } from "@/lib/gsap";
import { DarkroomLamp } from "./darkroom-lamp";
import { WallSwitch } from "./wall-switch";
import styles from "./entry-experience.module.css";

const HINT_DELAY_MS = 1200;
const REVEAL_SECONDS = 1.6;
const REVEAL_FALLBACK_MS = 1850;
const REDUCED_EXIT_MS = 250;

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
  const [switchOn, setSwitchOn] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [revealing, setRevealing] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const hintTimerRef = useRef<number | null>(null);
  const reducedExitRef = useRef<number | null>(null);
  const revealFallbackRef = useRef<number | null>(null);
  const veilTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const revealTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const exitRef = useRef(false);
  const revealStartedRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0, valid: false });

  const clearAllTimers = useCallback(() => {
    for (const timer of [hintTimerRef, reducedExitRef, revealFallbackRef]) {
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
        ?.querySelector<HTMLButtonElement>("[data-entry-switch]")
        ?.focus({ preventScroll: true });
    }
  }, [active]);

  useEffect(
    () => () => {
      clearAllTimers();
      veilTweenRef.current?.kill();
      revealTweenRef.current?.kill();
    },
    [clearAllTimers]
  );

  const finish = useCallback(() => {
    if (exitRef.current) {
      return;
    }

    exitRef.current = true;
    writeEntryComplete();
    clearAllTimers();
    veilTweenRef.current?.kill();
    revealTweenRef.current?.kill();

    document.documentElement.dataset.entry = "complete";
    document.documentElement.classList.remove("entry-active");
    setActive(false);
  }, [clearAllTimers]);

  const handleToggle = useCallback(() => {
    if (exitRef.current || switchOn) {
      return;
    }

    setSwitchOn(true);

    /* Reduced motion: no lamp flicker, no veil and no mask — straight to the Hero. */
    if (prefersReducedMotion) {
      setRevealing(true);
      reducedExitRef.current = window.setTimeout(finish, REDUCED_EXIT_MS);
      return;
    }

    hintTimerRef.current = window.setTimeout(() => setHintVisible(true), HINT_DELAY_MS);

    if (veilRef.current) {
      veilTweenRef.current?.kill();
      veilTweenRef.current = gsap.fromTo(
        veilRef.current,
        { opacity: 0 },
        { opacity: 0.35, duration: 0.9, ease: "power2.out" }
      );
    }
  }, [finish, prefersReducedMotion, switchOn]);

  const beginReveal = useCallback(
    (x: number, y: number) => {
      if (exitRef.current || revealStartedRef.current || !switchOn || prefersReducedMotion) {
        return;
      }

      revealStartedRef.current = true;
      setRevealing(true);

      const root = rootRef.current;
      if (!root) {
        finish();
        return;
      }

      const farX = Math.max(x, window.innerWidth - x);
      const farY = Math.max(y, window.innerHeight - y);
      const radius = Math.ceil(Math.hypot(farX, farY)) + 8;

      root.style.setProperty("--reveal-x", `${x}px`);
      root.style.setProperty("--reveal-y", `${y}px`);
      root.style.setProperty("--reveal-radius", "0px");

      revealTweenRef.current = gsap.fromTo(
        root,
        { "--reveal-radius": "0px" },
        {
          "--reveal-radius": `${radius}px`,
          duration: REVEAL_SECONDS,
          ease: "power2.inOut",
          onComplete: finish,
        }
      );

      if (veilRef.current) {
        veilTweenRef.current?.kill();
        veilTweenRef.current = gsap.to(veilRef.current, {
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
        });
      }

      /* A hidden or throttled tab may not run rAF; never trap the visitor inside. */
      revealFallbackRef.current = window.setTimeout(finish, REVEAL_FALLBACK_MS);
    },
    [finish, prefersReducedMotion, switchOn]
  );

  useEffect(() => {
    if (!active || !switchOn || prefersReducedMotion || revealing) {
      return;
    }

    const isButton = (event: PointerEvent) =>
      event.target instanceof Element && Boolean(event.target.closest("button"));

    const handlePointerDown = (event: PointerEvent) => {
      if (isButton(event)) {
        return;
      }
      beginReveal(event.clientX, event.clientY);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const previous = lastPointerRef.current;
      lastPointerRef.current = { x: event.clientX, y: event.clientY, valid: true };

      if (isButton(event) || !previous.valid) {
        return;
      }

      const distance = Math.hypot(event.clientX - previous.x, event.clientY - previous.y);
      if (distance >= 8) {
        beginReveal(event.clientX, event.clientY);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [active, beginReveal, prefersReducedMotion, revealing, switchOn]);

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

  return (
    <div
      ref={rootRef}
      data-entry-root=""
      data-lamp-on={switchOn ? "true" : "false"}
      data-revealing={revealing ? "true" : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={content.dialogLabel}
      aria-describedby="entry-hint"
      className={styles.root}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.curtain}>
        <div ref={veilRef} className={styles.veil} aria-hidden="true" />
        <div className={styles.vignette} aria-hidden="true" />
        <div className={styles.grain} aria-hidden="true" />

        <div className={styles.lampSlot}>
          <DarkroomLamp
            on={switchOn}
            label={content.lampLabel}
            reducedMotion={prefersReducedMotion}
          />
        </div>

        <div className={styles.stage}>
          <WallSwitch
            on={switchOn}
            label={content.switchLabel}
            reducedMotion={prefersReducedMotion}
            onToggle={handleToggle}
          />
          <p
            id="entry-hint"
            className={styles.hint}
            data-visible={hintVisible || revealing ? "true" : undefined}
          >
            {content.hint}
          </p>
        </div>
      </div>

      <button type="button" className={styles.skip} onClick={finish}>
        {content.skip}
      </button>

      <p className="sr-only" role="status" aria-live="polite">
        {switchOn ? content.lampOn : ""}
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {revealing ? content.revealed : ""}
      </p>
    </div>
  );
}

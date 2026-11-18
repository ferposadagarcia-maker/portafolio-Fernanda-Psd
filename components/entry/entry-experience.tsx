"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { entryContent } from "@/lib/content/entry";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import { gsap } from "@/lib/gsap";
import styles from "./entry-experience.module.css";

const HOLD_SECONDS = 4;
const AUTO_SECONDS = 3;
const SHORT_PRESS_MS = 250;
const IDLE_DELAY_MS = 6000;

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

  /* Nothing is rendered on the server: returning visitors must not fetch the
     portrait, and the inline bootstrap already locked the page for first visits. */
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [percent, setPercent] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [autoRevealing, setAutoRevealing] = useState(false);
  const [idle, setIdle] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLButtonElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);

  const progressRef = useRef({ value: 0 });
  const revealTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const fadeTweenRef = useRef<ReturnType<typeof gsap.to> | null>(null);
  const revealedRef = useRef(false);
  const exitRef = useRef(false);
  const pressStartRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const fadeFallbackRef = useRef<number | null>(null);

  useEffect(() => {
    setActive(!readEntryComplete());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (revealed) {
      enterRef.current?.focus({ preventScroll: true });
    }
  }, [revealed]);

  useEffect(() => {
    if (active) {
      revealRef.current?.focus({ preventScroll: true });
    }
  }, [active]);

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

  useEffect(
    () => () => {
      revealTweenRef.current?.kill();
      fadeTweenRef.current?.kill();
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      if (watchdogRef.current !== null) {
        window.clearTimeout(watchdogRef.current);
      }
      if (fadeFallbackRef.current !== null) {
        window.clearTimeout(fadeFallbackRef.current);
      }
    },
    []
  );

  const markActivity = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = null;
    setIdle(false);

    if (revealedRef.current || prefersReducedMotion) {
      return;
    }

    idleTimerRef.current = window.setTimeout(() => setIdle(true), IDLE_DELAY_MS);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!active) {
      return;
    }

    markActivity();

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [active, markActivity]);

  const clearWatchdog = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }, []);

  const paint = useCallback((value: number) => {
    const next = Math.max(0, Math.min(1, value));
    progressRef.current.value = next;

    const rounded = Math.round(next * 100);
    setPercent((previous) => (previous === rounded ? previous : rounded));

    const paper = paperRef.current;
    if (paper) {
      paper.style.setProperty("--photo-brightness", String(2.6 - 1.6 * next));
      paper.style.setProperty("--photo-contrast", String(0.35 + 0.65 * next));
      paper.style.setProperty("--photo-blur", `${(1 - next) * 10}px`);
      paper.style.setProperty("--veil-opacity", String(0.5 - 0.35 * next));
    }
  }, []);

  const markComplete = useCallback(() => {
    if (revealedRef.current) {
      return;
    }

    clearWatchdog();
    revealedRef.current = true;
    paint(1);
    setAutoRevealing(false);
    setRevealed(true);
    markActivity();
  }, [clearWatchdog, markActivity, paint]);

  const startAuto = useCallback(() => {
    if (revealedRef.current || prefersReducedMotion) {
      return;
    }

    clearWatchdog();
    revealTweenRef.current?.kill();
    setAutoRevealing(true);
    markActivity();

    const remaining = 1 - progressRef.current.value;
    const duration = AUTO_SECONDS * remaining;
    revealTweenRef.current = gsap.to(progressRef.current, {
      value: 1,
      duration,
      ease: "none",
      onUpdate: () => paint(progressRef.current.value),
      onComplete: markComplete,
    });
    watchdogRef.current = window.setTimeout(markComplete, (duration + 0.3) * 1000);
  }, [clearWatchdog, markActivity, markComplete, paint, prefersReducedMotion]);

  const startHold = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (revealedRef.current || prefersReducedMotion) {
        return;
      }
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic events (and some browsers) cannot capture a pointer id.
      }
      clearWatchdog();
      pressStartRef.current = performance.now();
      revealTweenRef.current?.kill();
      setAutoRevealing(false);
      markActivity();

      const remaining = 1 - progressRef.current.value;
      const duration = HOLD_SECONDS * remaining;
      revealTweenRef.current = gsap.to(progressRef.current, {
        value: 1,
        duration,
        ease: "none",
        onUpdate: () => paint(progressRef.current.value),
        onComplete: markComplete,
      });
      watchdogRef.current = window.setTimeout(markComplete, (duration + 0.3) * 1000);
    },
    [clearWatchdog, markActivity, markComplete, paint, prefersReducedMotion]
  );

  const endHold = useCallback(() => {
    if (revealedRef.current || prefersReducedMotion) {
      return;
    }

    revealTweenRef.current?.pause();

    if (performance.now() - pressStartRef.current < SHORT_PRESS_MS) {
      startAuto();
    } else {
      markActivity();
    }
  }, [markActivity, prefersReducedMotion, startAuto]);

  useEffect(() => {
    if (!active) {
      return;
    }

    if (prefersReducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealTweenRef.current?.kill();
      markComplete();
    }
  }, [active, markComplete, prefersReducedMotion]);

  const finish = useCallback(() => {
    if (exitRef.current) {
      return;
    }

    exitRef.current = true;
    writeEntryComplete();
    revealTweenRef.current?.kill();
    clearWatchdog();

    const complete = () => {
      if (fadeFallbackRef.current !== null) {
        window.clearTimeout(fadeFallbackRef.current);
        fadeFallbackRef.current = null;
      }
      document.documentElement.dataset.entry = "complete";
      document.documentElement.classList.remove("entry-active");
      setActive(false);
    };

    if (prefersReducedMotion || !rootRef.current) {
      complete();
      return;
    }

    fadeTweenRef.current = gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.5,
      ease: "power2.out",
      onComplete: complete,
    });
    /* A hidden or throttled tab may not run rAF; never trap the visitor inside. */
    fadeFallbackRef.current = window.setTimeout(complete, 700);
  }, [clearWatchdog, prefersReducedMotion]);

  /* Focus moves to the Hero only after React commits the dialog removal. */
  useEffect(() => {
    if (active || !mounted || !exitRef.current) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.getElementById("hero-title")?.focus({ preventScroll: true });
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

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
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
      role="dialog"
      aria-modal="true"
      aria-label={content.safelight}
      aria-describedby="entry-instruction"
      className={styles.root}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.vignette} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />

      <button type="button" className={`${styles.button} ${styles.skip}`} onClick={finish}>
        {content.skip}
      </button>

      <div className={styles.stage}>
        <p className={styles.safelightLabel}>{content.safelight}</p>

        <div
          className={styles.tray}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
        >
          <div ref={paperRef} className={styles.paper}>
            <Image
              src="/images/portrait.jpg"
              alt={content.portraitAlt}
              width={1333}
              height={2000}
              priority
              sizes="(max-width: 640px) 70vw, 420px"
              className={styles.photo}
            />
            <span className={styles.veil} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.readout}>
          <span className={styles.counter} aria-hidden="true">
            {String(percent).padStart(2, "0")} %
          </span>
          <p id="entry-instruction" className={styles.instruction} data-idle={idle ? "true" : undefined}>
            {autoRevealing ? content.revelando : content.holdInstruction}
          </p>
          <p className="sr-only" role="status" aria-live="polite">
            {revealed ? content.revelado : ""}
          </p>

          <div className={styles.actions}>
            {!revealed ? (
              <button
                ref={revealRef}
                type="button"
                className={styles.button}
                onClick={startAuto}
                disabled={autoRevealing}
              >
                {content.reveal}
              </button>
            ) : (
              <>
                <span className={styles.revealedLabel}>{content.revelado}</span>
                <button
                  ref={enterRef}
                  type="button"
                  className={`${styles.button} ${styles.buttonPrimary}`}
                  onClick={finish}
                >
                  {content.enter}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

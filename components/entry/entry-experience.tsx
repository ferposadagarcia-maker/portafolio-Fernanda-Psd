"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { entryContent } from "@/lib/content/entry";
import { ENTRY_COMPLETE_VALUE, ENTRY_SESSION_KEY } from "@/lib/entry";
import styles from "./entry-experience.module.css";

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

/**
 * Minimal darkroom placeholder. It keeps the one-visit session rule, the
 * scroll lock and the focus hand-off to the Hero; the reveal visual arrives in
 * Fase 2.
 */
export function EntryExperience() {
  const { locale } = useLanguage();
  const content = entryContent[locale];
  const lenis = useLenis();

  const [active, setActive] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const finishedRef = useRef(false);

  /* The pre-hydration script already hid the entry for returning visitors. */
  useEffect(() => {
    const root = document.documentElement;

    if (readEntryComplete()) {
      root.dataset.entry = "complete";
      root.classList.remove("entry-active");
      setActive(false);
      return;
    }

    root.dataset.entry = "pending";

    const frame = window.requestAnimationFrame(() => {
      enterRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!active) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("entry-active");

    return () => root.classList.remove("entry-active");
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

  const finish = useCallback(() => {
    if (finishedRef.current) {
      return;
    }

    finishedRef.current = true;
    writeEntryComplete();

    const root = document.documentElement;
    root.dataset.entry = "complete";
    root.classList.add("entry-skip-reveal");
    root.classList.remove("entry-active");
    setActive(false);
  }, []);

  /* Focus moves to the Hero only after React commits the dialog removal. */
  useEffect(() => {
    if (active || !finishedRef.current) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.getElementById("hero-title")?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [active]);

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

  if (!active) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      data-entry-root=""
      role="dialog"
      aria-modal="true"
      aria-label={content.title.join(" ")}
      className={styles.root}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.actions}>
        <button
          ref={enterRef}
          type="button"
          className={`${styles.button} ${styles.buttonPrimary}`}
          onClick={finish}
        >
          {content.enter}
        </button>
        <button type="button" className={styles.button} onClick={finish}>
          {content.skip}
        </button>
      </div>

      <noscript>
        <style>{`[data-entry-root]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

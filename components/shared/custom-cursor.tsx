"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePointer } from "@/hooks/use-pointer";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import styles from "./custom-cursor.module.css";

interface CustomCursorProps {
  /** Optional contextual label for interactive areas. */
  label?: string;
}

const INERTIA = 0.19;

/**
 * Glass-like custom cursor.
 *
 * - Enabled only on precise, non-coarse pointers (never on touch screens).
 * - Disabled when the user prefers reduced motion, so the native cursor stays.
 * - `aria-hidden` and `pointer-events-none`, so it never blocks native input.
 * - Position follows the shared pointer value with a short easing trail.
 * - Reads `data-cursor-label` from the hovered element to show a contextual
 *   word (`OPEN` on the entry sculpture) without a second cursor instance.
 */
export function CustomCursor({ label }: CustomCursorProps) {
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const hasCoarsePointer = useMediaQuery("(any-pointer: coarse)");
  const prefersReducedMotion = useReducedMotion();
  const pointer = usePointer();

  const isEnabled = hasFinePointer && !hasCoarsePointer && !prefersReducedMotion;

  const cursorRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef(pointer);
  pointerRef.current = pointer;
  const labelHostRef = useRef<Element | null>(null);

  const [contextLabel, setContextLabel] = useState<string | null>(null);
  const activeLabel = contextLabel ?? label ?? null;

  /* The shared pointer hook re-renders on every move. The cursor transform is
     written from this frame loop instead, which keeps the easing smooth and
     avoids restarting the animation on each render. */
  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let frame = 0;
    let currentX = pointerRef.current.x;
    let currentY = pointerRef.current.y;

    const tick = () => {
      const { x, y, isInside } = pointerRef.current;

      currentX += (x - currentX) * INERTIA;
      currentY += (y - currentY) * INERTIA;

      const element = cursorRef.current;
      if (element) {
        element.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        element.dataset.visible = isInside ? "true" : "false";
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frame);
  }, [isEnabled]);

  /* Contextual label detection: one pair of delegated listeners. */
  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const handleOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const host = target.closest<HTMLElement>("[data-cursor-label]");
      labelHostRef.current = host;
      setContextLabel(host?.dataset.cursorLabel ?? null);
    };

    const handleOut = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const host = target.closest<HTMLElement>("[data-cursor-label]");
      if (!host) {
        return;
      }

      const next = event.relatedTarget;
      if (next instanceof Node && host.contains(next)) {
        return;
      }

      labelHostRef.current = null;
      setContextLabel(null);
    };

    const handleLeave = () => {
      labelHostRef.current = null;
      setContextLabel(null);
    };

    document.addEventListener("pointerover", handleOver, { passive: true });
    document.addEventListener("pointerout", handleOut, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);

    return () => {
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("pointerout", handleOut);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [isEnabled]);

  /* If the labelled element is removed by a transition (the entry sculpture
     opening), pointerout may never fire. Clear the label as soon as its host
     leaves the document. */
  useEffect(() => {
    if (!isEnabled || !contextLabel) {
      return;
    }

    const observer = new MutationObserver(() => {
      const host = labelHostRef.current;
      if (!host || !host.isConnected) {
        labelHostRef.current = null;
        setContextLabel(null);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [contextLabel, isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-custom-cursor=""
      data-visible="false"
      data-label={activeLabel ? "true" : "false"}
      className={styles.cursor}
    >
      <span className={styles.lens} />
      <span className={styles.glint} />
      <span className={styles.label}>{activeLabel}</span>
    </div>
  );
}

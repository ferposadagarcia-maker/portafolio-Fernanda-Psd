"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Project } from "@/lib/content/projects";
import { gsap } from "@/lib/gsap";
import { PencilMark } from "./pencil-mark";
import styles from "./work.module.css";

export type ContactFrameData =
  | {
      readonly kind: "project";
      readonly number: number;
      readonly project: Project;
      readonly markVariant: number;
    }
  | { readonly kind: "intro"; readonly number: number }
  | {
      readonly kind: "discard";
      readonly number: number;
      readonly variant: number;
      readonly crossed?: boolean;
      readonly blueMark?: boolean;
    };

interface ContactFrameProps {
  readonly frame: ContactFrameData;
  readonly introText: string;
  readonly filmPrint: string;
  readonly frameNumberPrefix: string;
  readonly viewCasePrefix: string;
  readonly viewCaseHint: string;
  readonly doubleExposureLabel: string;
  readonly rejectFrameLabel: string;
  readonly muuText: string;
  readonly coverAvailable?: boolean;
  readonly onProjectOpen?: (project: Project, frame: HTMLAnchorElement) => void;
  readonly onProjectEnter?: (event: ReactPointerEvent<HTMLAnchorElement>, project: Project) => void;
  readonly onProjectMove?: (event: ReactPointerEvent<HTMLAnchorElement>) => void;
  readonly onProjectLeave?: () => void;
}

const TONE_CLASSES = [styles.tone0, styles.tone1, styles.tone2];
const COVER_SIZES = "(min-width: 1024px) 15vw, (min-width: 640px) 10vw, 45vw";
const DOUBLE_EXPOSURE_FRAME = 8;
const REJECT_EGG_FRAME = 6;

function CrossMark() {
  return (
    <svg
      className={styles.crossMark}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M14 16C34 35 62 65 86 85" />
      <path d="M85 14C64 36 35 64 15 86" />
    </svg>
  );
}

function CowSpots() {
  return (
    <svg className={styles.cowSpots} viewBox="0 0 100 66" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <path d="M8 12c8-9 21-6 24 3 2 8-6 12-13 14C9 31 3 21 8 12Z" />
        <path d="M48 4c10-6 22 1 20 11-2 9-13 8-20 12-9 5-16-5-12-13 3-6 7-8 12-10Z" />
        <path d="M72 36c9-7 23 0 21 11-2 10-14 11-22 8-9-4-8-14 1-19Z" />
        <path d="M18 44c8-4 17 2 16 10-1 7-10 10-16 6-6-4-6-12 0-16Z" />
      </g>
      <g fill="var(--color-contact-strip)">
        <ellipse cx="54" cy="18" rx="5" ry="3" />
        <ellipse cx="82" cy="47" rx="4" ry="2.5" />
        <ellipse cx="22" cy="52" rx="3" ry="2" />
      </g>
    </svg>
  );
}

export function ContactFrame({
  frame,
  introText,
  filmPrint,
  frameNumberPrefix,
  viewCasePrefix,
  viewCaseHint,
  doubleExposureLabel,
  rejectFrameLabel,
  muuText,
  coverAvailable = false,
  onProjectOpen,
  onProjectEnter,
  onProjectMove,
  onProjectLeave,
}: ContactFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const [doubleExposureVisible, setDoubleExposureVisible] = useState(false);
  const [rejectedRevealed, setRejectedRevealed] = useState(false);
  const cowRef = useRef<HTMLSpanElement>(null);
  const muuRef = useRef<HTMLSpanElement>(null);
  const rejectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const frameNumber = `${frameNumberPrefix} ${String(frame.number).padStart(2, "0")}A`;
  const discardVariant = frame.kind === "discard" ? frame.variant : 0;
  const grainStyle = {
    "--grain-opacity": String(0.05 + (discardVariant % 3) * 0.025),
  } as CSSProperties;

  useEffect(() => {
    const overlay = cowRef.current;
    if (!overlay) {
      return;
    }
    gsap.to(overlay, {
      opacity: doubleExposureVisible ? 1 : 0,
      duration: prefersReducedMotion ? 0 : 0.35,
      ease: "power2.out",
    });
    return () => gsap.killTweensOf(overlay);
  }, [doubleExposureVisible, prefersReducedMotion]);

  useEffect(() => {
    const text = muuRef.current;
    if (!text) {
      return;
    }
    if (!rejectedRevealed) {
      gsap.set(text, { opacity: 0, x: 0, rotation: 0 });
      return;
    }
    if (prefersReducedMotion) {
      gsap.set(text, { opacity: 1, x: 0, rotation: 0 });
      return;
    }
    const timeline = gsap.timeline();
    timeline
      .fromTo(text, { opacity: 0, x: -6, rotation: -4 }, { opacity: 1, x: 0, rotation: 0, duration: 0.26 })
      .to(text, { x: 3, duration: 0.05, repeat: 3, yoyo: true });
    return () => {
      timeline.kill();
      gsap.set(text, { clearProps: "transform" });
    };
  }, [rejectedRevealed, prefersReducedMotion]);

  useEffect(
    () => () => {
      if (rejectTimer.current) {
        clearTimeout(rejectTimer.current);
      }
    },
    []
  );

  const revealRejectEgg = () => {
    if (rejectTimer.current) {
      clearTimeout(rejectTimer.current);
    }
    setRejectedRevealed(true);
    rejectTimer.current = setTimeout(() => setRejectedRevealed(false), 1600);
  };

  return (
    <div className={styles.frameCell}>
      <span className={styles.filmPrint} aria-hidden="true">
        {filmPrint}
      </span>

      {frame.kind === "project" ? (
        <Link
          href={`/projects/${frame.project.slug}`}
          className={styles.projectFrame}
          aria-label={`${viewCasePrefix} ${frame.project.title}`}
          data-project-frame={frame.project.slug}
          onClick={(event) => {
            if (
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            ) {
              return;
            }
            event.preventDefault();
            onProjectOpen?.(frame.project, event.currentTarget);
          }}
          onPointerEnter={(event) => onProjectEnter?.(event, frame.project)}
          onPointerMove={(event) => onProjectMove?.(event)}
          onPointerLeave={() => onProjectLeave?.()}
        >
          <span className={styles.frameInner}>
            {frame.project.cover && coverAvailable ? (
              <Image
                src={frame.project.cover}
                alt=""
                fill
                sizes={COVER_SIZES}
                className={styles.cover}
              />
            ) : (
              <span className={styles.provisional}>
                <span className={styles.provisionalName}>{frame.project.title}</span>
              </span>
            )}
            <span className={styles.frameTitle}>{frame.project.title}</span>
            <span className={styles.viewHint} aria-hidden="true">
              {viewCaseHint}
            </span>
            <PencilMark variant={frame.markVariant} tone="red" className={styles.projectMark} />
          </span>
        </Link>
      ) : null}

      {frame.kind === "intro" ? (
        <div className={styles.decorFrame} aria-hidden="true" style={grainStyle}>
          <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
          <span className={styles.grain} />
          <span className={styles.introPaper}>
            <span>{introText}</span>
          </span>
          <PencilMark tone="intro" className={styles.introMark} />
        </div>
      ) : null}

      {frame.kind === "discard" && frame.number === DOUBLE_EXPOSURE_FRAME ? (
        <div
          className={styles.doubleExposureFrame}
          role="img"
          aria-label={doubleExposureLabel}
          tabIndex={0}
          style={grainStyle}
          onPointerEnter={() => setDoubleExposureVisible(true)}
          onPointerLeave={() => setDoubleExposureVisible(false)}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") {
              setDoubleExposureVisible(true);
            }
          }}
          onFocus={() => setDoubleExposureVisible(true)}
          onBlur={() => setDoubleExposureVisible(false)}
        >
          <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
          <span className={styles.grain} />
          <span ref={cowRef} className={styles.doubleExposureOverlay} aria-hidden="true">
            <CowSpots />
          </span>
        </div>
      ) : null}

      {frame.kind === "discard" && frame.number === REJECT_EGG_FRAME ? (
        <button
          type="button"
          className={styles.discardButton}
          aria-label={rejectFrameLabel}
          style={grainStyle}
          onClick={revealRejectEgg}
        >
          <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
          <span className={styles.grain} />
          <span className={styles.crossWrap} data-hidden={rejectedRevealed}>
            <CrossMark />
          </span>
          <span ref={muuRef} className={styles.muuText} aria-live="polite">
            {rejectedRevealed ? muuText : ""}
          </span>
        </button>
      ) : null}

      {frame.kind === "discard" &&
      frame.number !== DOUBLE_EXPOSURE_FRAME &&
      frame.number !== REJECT_EGG_FRAME ? (
        <div className={styles.decorFrame} aria-hidden="true" style={grainStyle}>
          <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
          <span className={styles.grain} />
          {frame.crossed ? <CrossMark /> : null}
          {frame.blueMark ? <PencilMark tone="blue" className={styles.blueMark} /> : null}
        </div>
      ) : null}

      <span className={styles.frameNumber} aria-hidden="true">
        {frameNumber}
      </span>
    </div>
  );
}

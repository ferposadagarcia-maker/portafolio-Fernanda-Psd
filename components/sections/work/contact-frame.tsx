"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { LightLeak, type LightLeakVariant } from "@/components/shared/light-leak";
import type { Project } from "@/lib/content/projects";
import { gsap } from "@/lib/gsap";
import { FilmDust } from "./film-dust";
import { PencilMark } from "./pencil-mark";
import styles from "./work.module.css";

export type ContactFrameData =
  | {
      readonly kind: "project";
      readonly number: number;
      readonly project: Project;
      readonly markVariant: number;
      readonly filmPrintSide?: "top" | "bottom";
      readonly leak?: LightLeakVariant;
      readonly spill?: boolean;
    }
  | {
      readonly kind: "intro";
      readonly number: number;
      readonly filmPrintSide?: "top" | "bottom";
      readonly leak?: LightLeakVariant;
      readonly spill?: boolean;
    }
  | {
      readonly kind: "discard";
      readonly number: number;
      readonly variant: number;
      readonly blueMark?: boolean;
      readonly filmPrintSide?: "top" | "bottom";
      readonly leak?: LightLeakVariant;
      readonly spill?: boolean;
    };

interface ContactFrameProps {
  readonly frame: ContactFrameData;
  readonly introText: string;
  readonly filmPrint: string;
  readonly frameNumberPrefix: string;
  readonly viewCasePrefix: string;
  readonly viewCaseHint: string;
  readonly finePointer: boolean;
  readonly coverAvailable?: boolean;
  readonly onProjectOpen?: (project: Project, frame: HTMLAnchorElement) => void;
  readonly onProjectEnter?: (event: ReactPointerEvent<HTMLAnchorElement>, project: Project) => void;
  readonly onProjectFocus?: (project: Project) => void;
  readonly onProjectMove?: (event: ReactPointerEvent<HTMLAnchorElement>) => void;
  readonly onProjectLeave?: () => void;
}

const TONE_CLASSES = [styles.tone0, styles.tone1, styles.tone2];
const COVER_SIZES = "(min-width: 1024px) 15vw, (min-width: 640px) 10vw, 45vw";
const LEAK_IDLE_OPACITY = 0.28;
const DUST_FRAMES = [3, 6, 9, 12, 13] as const;

export function ContactFrame({
  frame,
  introText,
  filmPrint,
  frameNumberPrefix,
  viewCasePrefix,
  viewCaseHint,
  finePointer,
  coverAvailable = false,
  onProjectOpen,
  onProjectEnter,
  onProjectFocus,
  onProjectMove,
  onProjectLeave,
}: ContactFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const cellRef = useRef<HTMLDivElement>(null);
  const hoverEnabled = finePointer && !prefersReducedMotion && Boolean(frame.leak);

  const frameNumber = `${frameNumberPrefix} ${String(frame.number).padStart(2, "0")}A`;
  const discardVariant = frame.kind === "discard" ? frame.variant : 0;
  const grainStyle = {
    "--grain-opacity": String(0.05 + (discardVariant % 3) * 0.025),
  } as CSSProperties;

  useEffect(() => {
    const leak = cellRef.current?.querySelector<HTMLElement>('[data-leak-variant]:not([data-leak-variant="edge"])');
    return () => {
      if (leak) {
        gsap.killTweensOf(leak);
      }
    };
  }, []);

  const animateLeak = (active: boolean) => {
    if (!hoverEnabled) {
      return;
    }
    const leak = cellRef.current?.querySelector<HTMLElement>('[data-leak-variant]:not([data-leak-variant="edge"])');
    if (!leak) {
      return;
    }
    gsap.killTweensOf(leak);
    const idleOpacity =
      Number.parseFloat(getComputedStyle(leak).getPropertyValue("--leak-opacity")) || LEAK_IDLE_OPACITY;
    if (active) {
      gsap.to(leak, {
        opacity: 1,
        x: 14,
        scale: 1.1,
        duration: 2.6,
        ease: "sine.inOut",
        overwrite: true,
      });
      return;
    }
    gsap.to(leak, {
      opacity: idleOpacity,
      x: 0,
      scale: 1,
      duration: 0.6,
      ease: "power2.out",
      overwrite: true,
      clearProps: "transform",
    });
  };

  return (
    <div
      ref={cellRef}
      className={styles.frameCell}
      data-frame-number={frame.number}
      data-leak-host={frame.leak ? "true" : undefined}
      onPointerEnter={hoverEnabled ? () => animateLeak(true) : undefined}
      onPointerLeave={hoverEnabled ? () => animateLeak(false) : undefined}
    >
      {frame.filmPrintSide ? (
        <span
          className={styles.filmPrint}
          data-film-print
          data-side={frame.filmPrintSide}
          aria-hidden="true"
        >
          {filmPrint}
        </span>
      ) : null}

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
          onFocus={() => onProjectFocus?.(frame.project)}
          onPointerEnter={(event) => onProjectEnter?.(event, frame.project)}
          onPointerMove={(event) => onProjectMove?.(event)}
          onPointerLeave={() => onProjectLeave?.()}
        >
          <span className={styles.frameInner} data-frame-visual>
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
            <span className={styles.shutterGlow} data-shutter-glow aria-hidden="true" />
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

      {frame.kind === "discard" ? (
        <div className={styles.decorFrame} aria-hidden="true" style={grainStyle}>
          <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
          <span className={styles.grain} />
          {(DUST_FRAMES as readonly number[]).includes(frame.number) ? (
            <FilmDust variant={frame.number % 5} />
          ) : null}
          {frame.blueMark ? <PencilMark tone="blue" className={styles.blueMark} /> : null}
        </div>
      ) : null}

      {frame.leak ? <LightLeak variant={frame.leak} className={styles.frameLeak} /> : null}
      {frame.spill ? <LightLeak variant="edge" className={styles.leakSpill} /> : null}

      <span className={styles.frameNumber} data-frame-number-label aria-hidden="true">
        {frameNumber}
      </span>
    </div>
  );
}

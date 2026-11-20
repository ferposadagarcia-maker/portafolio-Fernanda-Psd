import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import type { Project } from "@/lib/content/projects";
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
  readonly viewCasePrefix: string;
  readonly viewCaseHint: string;
  readonly coverAvailable?: boolean;
  readonly onProjectOpen?: (project: Project, frame: HTMLAnchorElement) => void;
  readonly onProjectEnter?: (event: ReactPointerEvent<HTMLAnchorElement>, project: Project) => void;
  readonly onProjectMove?: (event: ReactPointerEvent<HTMLAnchorElement>) => void;
  readonly onProjectLeave?: () => void;
}

const TONE_CLASSES = [styles.tone0, styles.tone1, styles.tone2];
const COVER_SIZES = "(min-width: 1024px) 15vw, (min-width: 640px) 10vw, 45vw";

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

export function ContactFrame({
  frame,
  introText,
  viewCasePrefix,
  viewCaseHint,
  coverAvailable = false,
  onProjectOpen,
  onProjectEnter,
  onProjectMove,
  onProjectLeave,
}: ContactFrameProps) {
  const frameNumber = `${String(frame.number).padStart(2, "0")}A`;

  if (frame.kind === "project") {
    return (
      <div className={styles.frameCell}>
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
        <span className={styles.frameNumber} aria-hidden="true">
          {frameNumber}
        </span>
      </div>
    );
  }

  const discardVariant = frame.kind === "discard" ? frame.variant : 0;
  const grainStyle = {
    "--grain-opacity": String(0.05 + (discardVariant % 3) * 0.025),
  } as CSSProperties;

  return (
    <div className={styles.frameCell}>
      <div className={styles.decorFrame} aria-hidden="true" style={grainStyle}>
        <span className={`${styles.discardTone} ${TONE_CLASSES[discardVariant % TONE_CLASSES.length]}`} />
        <span className={styles.grain} />
        {frame.kind === "intro" ? (
          <>
            <span className={styles.introPaper}>
              <span>{introText}</span>
            </span>
            <PencilMark tone="intro" className={styles.introMark} />
          </>
        ) : (
          <>
            {frame.crossed ? <CrossMark /> : null}
            {frame.blueMark ? <PencilMark tone="blue" className={styles.blueMark} /> : null}
          </>
        )}
      </div>
      <span className={styles.frameNumber} aria-hidden="true">
        {frameNumber}
      </span>
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/components/shared/language-provider";
import { projectCaseContent } from "@/lib/content/project-case";
import {
  getProjectFrameNumber,
  type Project,
  type ProjectImageAvailability,
} from "@/lib/content/projects";
import styles from "./project-detail.module.css";

interface ProjectDetailProps {
  readonly project: Project;
  readonly availability: ProjectImageAvailability;
  readonly headingId: string;
  readonly headingLevel?: "h1" | "h2";
  readonly className?: string;
  readonly onCaptureChange?: (src: string) => void;
}

const GALLERY_SIZES = "(min-width: 1024px) 45vw, 100vw";
const THUMB_SIZES = "120px";

interface Shot {
  readonly src: string;
  readonly label: string;
}

/** Contenido compacto reutilizado por el modal y por /projects/[slug]. */
export function ProjectDetail({
  project,
  availability,
  headingId,
  headingLevel = "h2",
  className = "",
  onCaptureChange,
}: ProjectDetailProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];
  const [activeSrc, setActiveSrc] = useState<string | null>(null);

  const Heading = headingLevel;
  const shots: Shot[] = [
    ...(project.cover && availability.cover
      ? [{ src: project.cover, label: content.coverLabel }]
      : []),
    ...project.gallery.flatMap((src, index): Shot[] =>
      availability.gallery[index] ? [{ src, label: `${content.captureLabel} ${index + 1}` }] : []
    ),
  ];
  const selected = shots.find((shot) => shot.src === activeSrc) ?? shots[0] ?? null;

  const selectShot = (src: string) => {
    setActiveSrc(src);
    onCaptureChange?.(src);
  };

  return (
    <div className={`${styles.detail} ${className}`}>
      <section className={styles.galleryColumn} aria-label={content.galleryLabel}>
        {selected ? (
          <div className={styles.mainFrame}>
            <Image
              src={selected.src}
              alt={`${project.title} — ${selected.label}`}
              fill
              sizes={GALLERY_SIZES}
              className={styles.galleryImage}
              data-reveal-image
            />
            <span className={styles.frameGrain} aria-hidden="true" />
          </div>
        ) : (
          <div
            className={`${styles.mainFrame} ${styles.placeholder}`}
            role="img"
            aria-label={content.capturePending}
            data-reveal-image
          >
            <span className={styles.frameGrain} aria-hidden="true" />
            <span className={styles.placeholderText}>{content.capturePending}</span>
          </div>
        )}

        {shots.length > 1 ? (
          <div className={styles.thumbs}>
            {shots.map((shot) => (
              <button
                key={shot.src}
                type="button"
                className={styles.thumb}
                aria-label={shot.label}
                aria-pressed={selected?.src === shot.src}
                onClick={() => selectShot(shot.src)}
              >
                <Image src={shot.src} alt="" fill sizes={THUMB_SIZES} className={styles.galleryImage} />
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <div className={styles.info}>
        <p className={styles.frameNumber} data-reveal-text>
          {getProjectFrameNumber(project.slug)}
        </p>
        <Heading id={headingId} className={`display-title ${styles.title}`} data-reveal-text>
          {project.title}
        </Heading>
        <p className={styles.role} data-reveal-text>
          {project.role[locale]}
        </p>
        <p className={styles.summary} data-reveal-text>
          {project.summary[locale]}
        </p>

        <div className={styles.stackRow} data-reveal-text>
          <span className={styles.blockLabel}>{content.stackLabel}</span>
          {project.stack.length > 0 ? (
            <ul className={styles.chips}>
              {project.stack.map((item) => (
                <li key={item} className={styles.chip}>
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <span className={styles.pending}>{content.stackPending}</span>
          )}
        </div>

        <section className={styles.block} data-reveal-text>
          <h3 className={styles.blockLabel}>{content.highlightsLabel}</h3>
          <ul className={styles.highlights}>
            {project.highlights[locale].slice(0, 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <div className={styles.actions} data-reveal-text>
          {project.links.demo ? (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.button}
            >
              {content.demo} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          {project.links.repo ? (
            <a
              href={project.links.repo}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.button}
            >
              {content.repository} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

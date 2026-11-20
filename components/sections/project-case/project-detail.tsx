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
}

const GALLERY_SIZES = "(min-width: 1024px) 45vw, 100vw";
const THUMB_SIZES = "120px";

/** Contenido compacto reutilizado por el modal y por /projects/[slug]. */
export function ProjectDetail({
  project,
  availability,
  headingId,
  headingLevel = "h2",
  className = "",
}: ProjectDetailProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];
  const [activeIndex, setActiveIndex] = useState(-1);

  const Heading = headingLevel;
  const availableShots = project.gallery
    .map((src, index) => ({ src, index }))
    .filter((shot) => availability.gallery[shot.index] ?? false);
  const selected = availableShots.find((shot) => shot.index === activeIndex) ?? null;
  const mainSrc =
    selected?.src ??
    (project.cover && availability.cover ? project.cover : (availableShots[0]?.src ?? null));

  return (
    <div className={`${styles.detail} ${className}`}>
      <section className={styles.galleryColumn} aria-label={content.galleryLabel}>
        {mainSrc ? (
          <div className={styles.mainFrame}>
            <Image
              src={mainSrc}
              alt={`${project.title} — ${content.galleryLabel}`}
              fill
              sizes={GALLERY_SIZES}
              className={styles.galleryImage}
            />
            <span className={styles.frameGrain} aria-hidden="true" />
          </div>
        ) : (
          <div className={`${styles.mainFrame} ${styles.placeholder}`} role="img" aria-label={content.capturePending}>
            <span className={styles.frameGrain} aria-hidden="true" />
            <span className={styles.placeholderText}>{content.capturePending}</span>
          </div>
        )}

        {project.gallery.length > 0 ? (
          <div className={styles.thumbs}>
            {project.gallery.map((src, index) => {
              if (!(availability.gallery[index] ?? false)) {
                return <span key={src} className={`${styles.thumb} ${styles.thumbPlaceholder}`} aria-hidden="true" />;
              }
              return (
                <button
                  key={src}
                  type="button"
                  className={styles.thumb}
                  aria-label={`${content.captureLabel} ${index + 1}`}
                  aria-pressed={mainSrc === src}
                  onClick={() => setActiveIndex(index)}
                >
                  <Image src={src} alt="" fill sizes={THUMB_SIZES} className={styles.galleryImage} />
                </button>
              );
            })}
          </div>
        ) : null}
      </section>

      <div className={styles.info}>
        <p className={styles.frameNumber}>{getProjectFrameNumber(project.slug)}</p>
        <Heading id={headingId} className={`display-title ${styles.title}`}>
          {project.title}
        </Heading>
        <p className={styles.role}>{project.role[locale]}</p>
        <p className={styles.summary}>{project.summary[locale]}</p>

        <div className={styles.stackRow}>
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

        <section className={styles.block}>
          <h2 className={styles.blockLabel}>{content.highlightsLabel}</h2>
          <ul className={styles.highlights}>
            {project.highlights[locale].slice(0, 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <div className={styles.actions}>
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

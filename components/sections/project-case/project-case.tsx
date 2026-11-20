"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/shared/language-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { projectCaseContent } from "@/lib/content/project-case";
import type { Project } from "@/lib/content/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./project-case.module.css";

gsap.registerPlugin(useGSAP);

interface ProjectCaseProps {
  readonly project: Project;
  readonly previous: { readonly slug: string; readonly title: string } | null;
  readonly next: { readonly slug: string; readonly title: string } | null;
  readonly repo: string | null;
  readonly demo: string | null;
}

const GALLERY_SIZES = "(min-width: 1024px) 50vw, 100vw";

export function ProjectCase({ project, previous, next, repo, demo }: ProjectCaseProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion || !titleRef.current || !summaryRef.current) {
        return;
      }
      gsap.fromTo(
        [titleRef.current, summaryRef.current],
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
        }
      );
    },
    { scope: rootRef, dependencies: [prefersReducedMotion, project.slug] }
  );

  return (
    <article ref={rootRef} className={styles.article}>
      <header className={styles.header}>
        <h1 ref={titleRef} className={`display-title ${styles.title}`}>
          {project.title}
        </h1>
        <div className={styles.meta}>
          <span>{project.year ?? content.undated}</span>
          <span aria-hidden="true">·</span>
          <span>{project.role[locale]}</span>
        </div>
      </header>

      <p ref={summaryRef} className={styles.summary}>
        {project.summary[locale]}
      </p>

      <div className={styles.stackRow}>
        <span className={styles.blockLabel}>{content.stackLabel}</span>
        {project.stack.length > 0 ? (
          <ul className={styles.stack}>
            {project.stack.map((item) => (
              <li key={item} className={styles.stackTag}>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <span className={styles.pending}>{content.stackPending}</span>
        )}
      </div>

      <div className={styles.columns}>
        <section className={styles.block} aria-labelledby="case-description">
          <h2 id="case-description" className={styles.blockLabel}>
            {content.descriptionLabel}
          </h2>
          <p className={styles.body}>{project.description[locale]}</p>
        </section>

        <section className={styles.block} aria-labelledby="case-highlights">
          <h2 id="case-highlights" className={styles.blockLabel}>
            {content.highlightsLabel}
          </h2>
          <ul className={styles.highlights}>
            {project.highlights[locale].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      {repo || demo ? (
        <div className={styles.actions}>
          {repo ? (
            <a href={repo} target="_blank" rel="noreferrer noopener" className={styles.button}>
              {content.repository} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          {demo ? (
            <a href={demo} target="_blank" rel="noreferrer noopener" className={styles.button}>
              {content.demo} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      ) : null}

      {project.gallery.length > 0 ? (
        <section className={styles.gallery} aria-labelledby="case-gallery">
          <h2 id="case-gallery" className={styles.blockLabel}>
            {project.title}
          </h2>
          <div className={styles.galleryGrid}>
            {project.gallery.map((src, index) => (
              <div key={src} className={styles.galleryFrame}>
                <Image
                  src={src}
                  alt={`${project.title} ${index + 1}`}
                  fill
                  sizes={GALLERY_SIZES}
                  className={styles.galleryImage}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <nav className={styles.pager} aria-label={content.paginationLabel}>
        {previous ? (
          <Link href={`/projects/${previous.slug}`} className={styles.pagerLink}>
            <span className={styles.pagerLabel}>{content.previous}</span>
            <span>{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        <Link href="/#work" className={styles.backLink}>
          {content.back}
        </Link>
        {next ? (
          <Link href={`/projects/${next.slug}`} className={`${styles.pagerLink} ${styles.nextLink}`}>
            <span className={styles.pagerLabel}>{content.next}</span>
            <span>{next.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}

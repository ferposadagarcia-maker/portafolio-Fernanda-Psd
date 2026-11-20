"use client";

import Link from "next/link";
import { useLanguage } from "@/components/shared/language-provider";
import { projectCaseContent } from "@/lib/content/project-case";
import type { Project, ProjectImageAvailability } from "@/lib/content/projects";
import { ProjectDetail } from "./project-detail";
import styles from "./project-case.module.css";

interface ProjectCaseProps {
  readonly project: Project;
  readonly availability: ProjectImageAvailability;
  readonly previous: { readonly slug: string; readonly title: string } | null;
  readonly next: { readonly slug: string; readonly title: string } | null;
}

export function ProjectCase({ project, availability, previous, next }: ProjectCaseProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];

  return (
    <article className={styles.article}>
      <ProjectDetail
        project={project}
        availability={availability}
        headingId="case-title"
        headingLevel="h1"
      />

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

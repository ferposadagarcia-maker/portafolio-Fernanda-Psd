"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Project } from "@/lib/content/projects";
import { easeOut } from "@/lib/motion";

interface ProjectCardProps {
  project: Project;
  index: number;
  labels: {
    project: string;
    repository: string;
  };
}

/**
 * Reusable project card. It only renders fields that exist in the verified
 * data model, so missing links or images never produce broken controls.
 */
export function ProjectCard({ project, index, labels }: ProjectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3, ease: easeOut }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--border)] bg-[var(--surface-strong)] shadow-[var(--shadow-soft)]"
    >
      <div className="relative aspect-[16/11] overflow-hidden bg-[var(--background-secondary)]">
        {project.image ? (
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="gradient-iridescent h-full w-full" aria-hidden="true" />
        )}

        <span className="absolute left-4 top-4 rounded-full border border-[var(--border)] bg-[var(--surface-strong)] px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.24em] text-[var(--color-paper-dim)]">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <h3 className="min-w-0 font-display display-condensed text-[clamp(1.5rem,2.2vw,2rem)] leading-[0.95] tracking-[-0.03em]">
            {project.name}
          </h3>
          {project.projectUrl ? (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="shrink-0 text-lg text-[var(--color-film-amber)] transition-transform hover:-translate-y-0.5"
              aria-label={`${project.name} — ${labels.project}`}
            >
              ↗
            </a>
          ) : null}
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.description}
        </p>

        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="rounded-full border border-[var(--border)] px-3 py-1 text-[0.6875rem] text-[var(--color-paper-dim)]"
            >
              {technology}
            </li>
          ))}
        </ul>

        {project.projectUrl || project.repositoryUrl ? (
          <div className="mt-auto flex flex-wrap gap-5 border-t border-[var(--border)] pt-4 text-[0.75rem] font-semibold uppercase tracking-[0.18em]">
            {project.projectUrl ? (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-[var(--color-film-amber)]"
              >
                {labels.project} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
            {project.repositoryUrl ? (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-[var(--text-secondary)]"
              >
                {labels.repository} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}

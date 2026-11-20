"use client";

import Link from "next/link";
import { useLanguage } from "@/components/shared/language-provider";
import { projectCaseContent } from "@/lib/content/project-case";

export function ProjectNotFound() {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale].notFound;

  return (
    <section className="flex min-h-[55vh] flex-col justify-center gap-5" aria-labelledby="case-not-found-title">
      <p className="font-mono text-[0.625rem] font-bold tracking-[0.22em] text-[var(--color-film-amber)] uppercase">
        404
      </p>
      <h1 id="case-not-found-title" className="display-title text-4xl md:text-6xl">
        {content.title}
      </h1>
      <p className="max-w-xl text-[var(--color-paper-dim)]">{content.description}</p>
      <Link
        href="/#work"
        className="w-fit rounded-full border border-[var(--color-darkroom-line)] px-5 py-3 font-mono text-xs font-bold tracking-[0.16em] text-[var(--color-film-amber)] uppercase hover:border-[var(--color-film-amber)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--color-film-amber)]"
      >
        {content.back}
      </Link>
    </section>
  );
}

"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { SectionReveal } from "@/components/shared/section-reveal";
import { projects } from "@/lib/content/projects";
import { ProjectCard } from "./project-card";
import { workContent } from "./work-content";

export function Work() {
  const { locale } = useLanguage();
  const content = workContent[locale];
  const hasProjects = projects.length > 0;

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <SectionReveal>
          <SectionHeading
            id="work-title"
            index={content.index}
            title={content.title}
            description={content.description}
          />
        </SectionReveal>

        {hasProjects ? (
          <div className="mt-14 grid gap-6 md:grid-cols-2 md:gap-7">
            {projects.map((project, index) => (
              <SectionReveal key={project.id} delay={index * 0.06}>
                <ProjectCard project={project} index={index} labels={content.card} />
              </SectionReveal>
            ))}
          </div>
        ) : (
          <SectionReveal className="mt-14 md:mt-16">
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-7 md:col-start-6">
                <div className="rounded-[var(--radius-2xl)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-7 md:p-10">
                  <p className="text-[0.625rem] font-bold uppercase tracking-[0.26em] text-[var(--color-film-amber)]">
                    {content.empty.status}
                  </p>
                  <p className="font-display display-condensed mt-4 text-[clamp(1.75rem,3vw,2.5rem)] leading-[0.95] tracking-[-0.03em]">
                    {content.empty.title}
                  </p>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                    {content.empty.description}
                  </p>
                </div>
              </div>
            </div>
          </SectionReveal>
        )}
      </div>
    </section>
  );
}

"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { SectionReveal } from "@/components/shared/section-reveal";
import { techStackContent } from "./tech-stack-content";

export function TechStack() {
  const { locale } = useLanguage();
  const content = techStackContent[locale];

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <SectionReveal>
          <SectionHeading
            id="stack-title"
            index={content.index}
            title={content.title}
            description={content.description}
          />
        </SectionReveal>

        <SectionReveal className="mt-14" delay={0.08}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.groups.map((group) => (
              <div
                key={group.label}
                className="min-w-0 rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8"
              >
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.26em] text-[var(--color-film-amber)]">
                  {group.label}
                </p>

                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0"
                    >
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.name}
                      </span>
                      <span className="text-right text-[0.6875rem] text-[var(--text-secondary)]">
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

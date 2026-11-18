"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { SectionReveal } from "@/components/shared/section-reveal";
import { aboutContent } from "./about-content";

export function About() {
  const { locale } = useLanguage();
  const content = aboutContent[locale];

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <SectionReveal className="md:col-span-5">
            <SectionHeading id="about-title" index={content.index} title={content.title} />

            <div
              className="gradient-iridescent mt-10 hidden aspect-square max-w-[15rem] items-center justify-center rounded-[var(--radius-3xl)] border border-[var(--border)] md:flex"
              aria-hidden="true"
            >
              <span className="font-display display-condensed text-[clamp(3.5rem,7vw,5rem)] leading-[0.9] text-[var(--color-safelight-deep)]">
                ✳
              </span>
            </div>
          </SectionReveal>

          <SectionReveal className="min-w-0 md:col-span-6 md:col-start-7" delay={0.1}>
            <blockquote className="border-l-2 border-[var(--accent)] pl-5 font-display text-[clamp(1.5rem,2.6vw,2.125rem)] leading-snug text-[var(--text-primary)]">
              “{content.quote}”
            </blockquote>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--text-secondary)]">
              {content.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}

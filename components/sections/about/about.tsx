"use client";

import Image from "next/image";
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
        <SectionReveal>
          <SectionHeading id="about-title" index={content.index} title={content.title} />
        </SectionReveal>

        {/* Foto y texto arrancan a la misma altura; la copia es pequeña, como una prueba de contacto. */}
        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-start md:gap-8">
          <SectionReveal className="md:col-span-4 lg:col-span-3">
            <figure className="w-[60%] max-w-[260px] md:w-full">
              <figcaption className="mb-3 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.24em] text-[var(--color-film-amber)]">
                {content.visual.frameLabel}
              </figcaption>
              <div className="border border-[var(--color-darkroom-line)] p-2.5 md:p-3">
                <div className="surface-paper rotate-[1.2deg] p-2 shadow-[var(--shadow-strong)]">
                  <div className="relative aspect-[2/3] overflow-hidden">
                    <Image
                      src="/images/portrait.jpg"
                      alt={content.visual.portraitAlt}
                      width={1333}
                      height={2000}
                      sizes="(max-width: 768px) 60vw, 260px"
                      className="h-full w-full object-cover object-top grayscale"
                    />
                  </div>
                </div>
              </div>
            </figure>
          </SectionReveal>

          <SectionReveal className="min-w-0 md:col-span-8 lg:col-span-7 lg:col-start-5" delay={0.1}>
            <blockquote className="border-l-2 border-[var(--accent)] pl-5 font-display text-[clamp(1.25rem,2vw,1.75rem)] leading-snug text-[var(--text-primary)]">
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

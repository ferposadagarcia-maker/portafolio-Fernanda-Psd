"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLanguage } from "@/components/shared/language-provider";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import { heroContent } from "./hero-content";

export function Hero() {
  const { locale } = useLanguage();
  const content = heroContent[locale];

  return (
    <section id="hero" className="relative overflow-hidden" aria-labelledby="hero-title">
      <div
        className="gradient-iridescent pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />
      <div
        className="light-leak pointer-events-none absolute -right-32 top-24 h-[26rem] w-[26rem] rounded-full opacity-50 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-custom relative pb-16 pt-32 md:pb-24 md:pt-40 lg:pt-44">
        <div className="grid items-end gap-14 lg:grid-cols-12 lg:gap-10">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="min-w-0 lg:col-span-7"
          >
            <motion.p
              variants={fadeInUp}
              className="flex items-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.28em] text-[var(--color-paper-dim)]"
            >
              <span className="h-px w-8 shrink-0 bg-[var(--color-safelight)]" aria-hidden="true" />
              {content.sectionLabel}
            </motion.p>

            <motion.h1
              id="hero-title"
              tabIndex={-1}
              variants={fadeInUp}
              className="display-title mt-7 text-[clamp(2.75rem,7vw,6rem)] font-bold leading-[1] tracking-[-0.02em] focus:outline-none"
            >
              <span className="block">Fernanda</span>
              <span className="block text-[var(--color-safelight)]">Posada.</span>
            </motion.h1>

            <motion.div
              variants={fadeInUp}
              className="mt-10 grid gap-8 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-10"
            >
              <div className="space-y-2 border-l border-[var(--border)] pl-4">
                {content.role.map((line) => (
                  <p
                    key={line}
                    className="text-sm font-bold text-[var(--color-paper)] md:text-[0.9375rem]"
                  >
                    {line}
                  </p>
                ))}
              </div>

              <p className="max-w-md text-base leading-relaxed text-[var(--color-paper-dim)] md:text-[1.0625rem]">
                {content.description}
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex min-h-11 items-center gap-3 rounded-full bg-[var(--color-safelight)] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-paper)] transition-colors hover:bg-[var(--color-safelight-deep)]"
              >
                {content.primaryCta}
                <span aria-hidden="true">↘</span>
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-paper)] transition-colors hover:border-[var(--color-film-amber)] hover:text-[var(--color-film-amber)]"
              >
                {content.secondaryCta}
              </a>
            </motion.div>
          </motion.div>

          <motion.figure
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0 lg:ml-auto"
          >
            <figcaption className="mb-3 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.24em] text-[var(--color-film-amber)]">
              {content.visual.frameLabel}
            </figcaption>
            <div className="border border-[var(--color-darkroom-line)] p-4 md:p-5">
              <div className="surface-paper -rotate-[1.5deg] p-[11px] shadow-[var(--shadow-strong)]">
                <div className="relative aspect-[2/3] overflow-hidden">
                  <Image
                    src="/images/photogram.jpg"
                    alt={content.visual.photogramAlt}
                    width={1200}
                    height={1800}
                    priority
                    sizes="(max-width: 1024px) 70vw, 420px"
                    className="h-full w-full object-cover object-top grayscale"
                  />
                </div>
              </div>
            </div>
          </motion.figure>
        </div>

        <div className="mt-16 flex items-center justify-between gap-6 border-t border-[var(--border)] pt-5 text-[0.625rem] font-bold uppercase tracking-[0.26em] text-[var(--color-paper-dim)] md:mt-20">
          <span>{content.scrollHint}</span>
          <span aria-hidden="true">01 / 05</span>
        </div>
      </div>
    </section>
  );
}

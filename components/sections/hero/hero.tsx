"use client";

import { motion } from "motion/react";
import { OpticalSculpture } from "@/components/entry/optical-sculpture";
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
              className="flex items-center gap-3 text-[0.6875rem] font-semibold uppercase tracking-[0.28em] text-[var(--text-muted)]"
            >
              <span className="h-px w-8 shrink-0 bg-[var(--accent)]" aria-hidden="true" />
              {content.sectionLabel}
            </motion.p>

            <motion.h1
              id="hero-title"
              tabIndex={-1}
              variants={fadeInUp}
              className="mt-7 font-serif text-[clamp(3.75rem,11vw,9.5rem)] leading-[0.88] tracking-[-0.04em]"
            >
              <span className="block">Fernanda</span>
              <span className="block text-[var(--accent)]">Posada.</span>
            </motion.h1>

            <motion.div
              variants={fadeInUp}
              className="mt-10 grid gap-8 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-10"
            >
              <div className="space-y-2 border-l border-[var(--border)] pl-4">
                {content.role.map((line) => (
                  <p
                    key={line}
                    className="text-sm font-semibold text-[var(--text-primary)] md:text-[0.9375rem]"
                  >
                    {line}
                  </p>
                ))}
              </div>

              <p className="max-w-md text-base leading-relaxed text-[var(--text-secondary)] md:text-[1.0625rem]">
                {content.description}
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex min-h-11 items-center gap-3 rounded-full bg-[var(--text-primary)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-colors hover:bg-[var(--accent)]"
              >
                {content.primaryCta}
                <span aria-hidden="true">↘</span>
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {content.secondaryCta}
              </a>
            </motion.div>
          </motion.div>

          {/* Prepared visual slot: no image is invented, only the frame is built. */}
          <motion.figure
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0 lg:ml-auto"
          >
            <div className="gradient-iridescent relative aspect-[5/6] overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--border)] bg-[var(--background-secondary)] shadow-[var(--shadow-strong)]">
              <div
                className="light-leak absolute inset-0 opacity-60"
                aria-hidden="true"
              />
              <div
                className="absolute inset-5 rounded-[calc(var(--radius-3xl)-0.5rem)] border border-[rgba(118,40,61,0.18)]"
                aria-hidden="true"
              />

              <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-4 text-[0.6875rem] uppercase tracking-[0.24em] text-[var(--text-secondary)]">
                <span>{content.visual.eyebrow}</span>
                <span>{content.visual.year}</span>
              </div>

              <div
                className="flex h-full items-center justify-center"
                data-hero-optics=""
              >
                <div className="w-[78%] max-w-[22rem] translate-y-1">
                  <OpticalSculpture variant="resting" />
                </div>
              </div>

              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 border-t border-[rgba(118,40,61,0.16)] pt-3 text-[0.6875rem] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                <span>{content.visual.caption}</span>
                <span>{content.visual.status}</span>
              </div>
            </div>
          </motion.figure>
        </div>

        <div className="mt-16 flex items-center justify-between gap-6 border-t border-[var(--border)] pt-5 text-[0.625rem] uppercase tracking-[0.26em] text-[var(--text-muted)] md:mt-20">
          <span>Chaotic Nature</span>
          <span className="hidden sm:inline">{content.scrollHint}</span>
          <span aria-hidden="true">01 / 05</span>
        </div>
      </div>
    </section>
  );
}

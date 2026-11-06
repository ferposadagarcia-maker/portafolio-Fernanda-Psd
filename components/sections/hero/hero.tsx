"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { HeroNavigation } from "./hero-navigation";
import { heroContent, type Locale } from "./hero-content";
import { fadeInUp, staggerContainer } from "@/lib/motion";

const SphereScene = dynamic(
  () => import("./sphere-scene").then((mod) => mod.SphereScene),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-full w-full"
        aria-hidden="true"
      >
        <div className="absolute right-[-10%] top-[-5%] h-[320px] w-[320px] rounded-full bg-gradient-to-br from-[rgba(166,166,161,0.2)] via-[rgba(242,239,232,0.3)] to-[rgba(112,43,59,0.1)] blur-3xl md:h-[520px] md:w-[520px]" />
      </div>
    ),
  }
);

export function Hero() {
  const [locale, setLocale] = useState<Locale>("en");
  const content = heroContent[locale];

  return (
    <section
      id="top"
      className="relative min-h-screen overflow-hidden bg-[var(--background)]"
      aria-labelledby="hero-title"
    >
      <HeroNavigation locale={locale} onLocaleChange={setLocale} />

      {/* 3D Sphere Layer - behind text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="pointer-events-none absolute right-[-20%] top-[-15%] z-0 h-[70vh] w-[70vh] md:right-[-12%] md:top-[-20%] md:h-[85vh] md:w-[85vh] lg:h-[95vh] lg:w-[95vh]"
      >
        <SphereScene />
      </motion.div>

      {/* Subtle foreground reflection/glow that can pass over text edges */}
      <div
        className="pointer-events-none absolute right-[5%] top-[15%] z-20 h-32 w-32 rounded-full bg-gradient-to-br from-[rgba(255,255,255,0.15)] to-transparent blur-2xl md:right-[12%] md:top-[20%] md:h-48 md:w-48"
        aria-hidden="true"
      />

      <div className="container-custom relative z-10 flex min-h-screen flex-col justify-center pt-24 pb-16 md:pt-28">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="relative max-w-5xl"
        >
          {/* Editorial label */}
          <motion.p
            variants={fadeInUp}
            className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)] md:mb-8"
          >
            {content.sectionLabel}
          </motion.p>

          {/* Name - Main typographic element */}
          <div className="relative">
            <motion.h1
              id="hero-title"
              variants={fadeInUp}
              className="font-serif text-[clamp(3.5rem,12vw,9rem)] leading-[0.92] tracking-[-0.03em] text-[var(--text-primary)]"
            >
              <span className="block">Fernanda</span>
              <span className="block">Posada.</span>
            </motion.h1>
          </div>

          {/* Content row - asymmetric layout */}
          <motion.div
            variants={fadeInUp}
            className="mt-8 flex flex-col gap-6 md:mt-10 md:max-w-xl md:flex-row md:items-start md:gap-10 lg:mt-12"
          >
            <div className="space-y-2 border-l border-[var(--border)] pl-4">
              {content.role.map((line) => (
                <p
                  key={line}
                  className="text-sm font-medium text-[var(--text-primary)] md:text-[0.9375rem]"
                >
                  {line}
                </p>
              ))}
            </div>

            <p className="max-w-md text-base leading-relaxed text-[var(--text-secondary)] md:text-[1.0625rem]">
              {content.description}
            </p>
          </motion.div>

          {/* Subtle editorial detail */}
          <motion.div
            variants={fadeInUp}
            className="mt-12 flex items-center gap-3 text-xs uppercase tracking-[0.15em] text-[var(--text-secondary)] md:mt-16"
          >
            <span className="h-px w-8 bg-[var(--border)]" />
            <span>{content.explore}</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Soft ambient gradient for depth */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 h-32 bg-gradient-to-t from-[var(--background)] to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}

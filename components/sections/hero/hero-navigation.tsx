"use client";

import { motion } from "motion/react";
import { heroContent, type Locale } from "./hero-content";

interface HeroNavigationProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

export function HeroNavigation({ locale, onLocaleChange }: HeroNavigationProps) {
  const content = heroContent[locale];

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 md:top-6"
    >
      <nav
        className="flex items-center justify-between rounded-full border border-[var(--border)] bg-[rgba(242,239,232,0.72)] px-4 py-2.5 shadow-[0_8px_30px_-12px_rgba(25,24,23,0.18)] backdrop-blur-md md:px-5"
        aria-label="Main navigation"
      >
        <a
          href="#top"
          className="font-serif text-lg tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
          aria-label="Fernanda Posada - Home"
        >
          FP
        </a>

        <div className="hidden items-center gap-6 md:flex">
          <a
            href="#work"
            className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            {content.nav.work}
          </a>
          <a
            href="#about"
            className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            {content.nav.about}
          </a>
          <a
            href="#contact"
            className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            {content.nav.contact}
          </a>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[rgba(255,255,255,0.35)] p-1">
          <button
            type="button"
            onClick={() => onLocaleChange("en")}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
              locale === "en"
                ? "bg-[var(--text-primary)] text-[var(--background)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
            aria-pressed={locale === "en"}
            aria-label="Switch to English"
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onLocaleChange("es")}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
              locale === "es"
                ? "bg-[var(--text-primary)] text-[var(--background)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
            aria-pressed={locale === "es"}
            aria-label="Cambiar a Español"
          >
            ES
          </button>
        </div>
      </nav>
    </motion.header>
  );
}

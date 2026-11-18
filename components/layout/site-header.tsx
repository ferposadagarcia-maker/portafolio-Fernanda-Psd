"use client";

import { motion } from "motion/react";
import { useLanguage } from "@/components/shared/language-provider";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { navigation } from "@/lib/content/navigation";
import { siteConfig } from "@/lib/content/site";

/**
 * Floating navigation pill.
 *
 * Mobile keeps the mark and language switch on the first row and moves the
 * section links to a second row. From tablet up everything fits on one line.
 */
export function SiteHeader() {
  const { locale } = useLanguage();

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed left-1/2 top-3 z-50 w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 md:top-5"
    >
      <nav
        aria-label={locale === "es" ? "Navegación principal" : "Main navigation"}
        className="glass rounded-[var(--radius-2xl)] px-4 py-3 shadow-[var(--shadow-medium)] md:rounded-full md:px-5 md:py-2.5"
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex items-center justify-between gap-4">
            <a
              href="#top"
              className="font-serif text-lg tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
              aria-label={`${siteConfig.name} — ${locale === "es" ? "Inicio" : "Home"}`}
            >
              {siteConfig.shortName}
            </a>

            <div className="md:hidden">
              <LocaleSwitch />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-2 md:border-0 md:pt-0">
            <ul className="flex min-w-0 items-center gap-4 sm:gap-6">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[0.8125rem] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {item.label[locale]}
                  </a>
                </li>
              ))}
            </ul>

            <div className="hidden md:block">
              <LocaleSwitch />
            </div>
          </div>
        </div>
      </nav>
    </motion.header>
  );
}

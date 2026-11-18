"use client";

import { useLanguage } from "@/components/shared/language-provider";

interface LocaleSwitchProps {
  className?: string;
}

/**
 * Shared EN/ES switch. Used by the floating site header and by the entry
 * experience so both surfaces read and write the same language context.
 */
export function LocaleSwitch({ className }: LocaleSwitchProps) {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className={`flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--color-darkroom-raised)] p-1 ${
        className ?? ""
      }`}
      role="group"
      aria-label={locale === "es" ? "Idioma" : "Language"}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-mono font-bold transition-colors ${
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
        onClick={() => setLocale("es")}
        className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-mono font-bold transition-colors ${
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
  );
}

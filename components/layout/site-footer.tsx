"use client";

import { footerContent } from "@/lib/content/footer";
import { siteConfig } from "@/lib/content/site";
import { useLanguage } from "@/components/shared/language-provider";

export function SiteFooter() {
  const { locale } = useLanguage();
  const content = footerContent[locale];
  const year = new Date().getFullYear();

  return (
    <footer className="surface-dark border-t border-[var(--color-safelight-deep)]">
      <div className="container-custom flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-[var(--color-paper-dim)]">
          © {year} {siteConfig.name} — {content.rights}
        </p>
        <a
          href="#contact"
          className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-paper)] hover:text-[var(--color-safelight)]"
        >
          {content.contact} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </footer>
  );
}

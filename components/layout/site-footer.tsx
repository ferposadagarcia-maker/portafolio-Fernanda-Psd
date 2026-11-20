"use client";

import { usePathname } from "next/navigation";
import { footerContent } from "@/lib/content/footer";
import { siteConfig } from "@/lib/content/site";
import { useLanguage } from "@/components/shared/language-provider";

export function SiteFooter() {
  const { locale } = useLanguage();
  const pathname = usePathname();
  const content = footerContent[locale];
  const year = new Date().getFullYear();

  return (
    <footer className="surface-dark border-t border-[var(--border)]">
      <div className="container-custom flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-[var(--color-paper-dim)]">
          © {year} {siteConfig.name} — {content.rights}
        </p>
        <a
          href={pathname === "/" ? "#contact" : "/#contact"}
          className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-paper)] hover:text-[var(--color-film-amber)]"
        >
          {content.contact} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { useLanguage } from "@/components/shared/language-provider";
import { headerContent } from "@/lib/content/header";
import { navigation } from "@/lib/content/navigation";
import { siteConfig } from "@/lib/content/site";

/** Darkroom header with a keyboard-accessible mobile menu. */
export function SiteHeader() {
  const { locale } = useLanguage();
  const pathname = usePathname();
  const content = headerContent[locale];
  const anchorHref = (hash: string) => (pathname === "/" ? hash : `/${hash}`);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border)] bg-[var(--color-darkroom)]">
      <div className="container-custom flex h-16 items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr]">
        <a
          href={anchorHref("#top")}
          className="display-title shrink-0 text-[clamp(1.375rem,1.8vw,1.75rem)] font-bold leading-[1] tracking-[-0.02em] text-[var(--color-paper)] hover:text-[var(--color-film-amber)]"
          aria-label={`${siteConfig.name} — ${content.homeLabel}`}
        >
          {siteConfig.shortName}
          <span className="text-[var(--color-safelight)]" aria-hidden="true">
            .
          </span>
        </a>

        <nav aria-label={content.navLabel} className="hidden md:block md:justify-self-center">
          <ul className="flex items-center gap-6">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={anchorHref(item.href)}
                  className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-[var(--color-paper-dim)] hover:text-[var(--color-film-amber)]"
                >
                  {item.label[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3 md:justify-self-end md:gap-5">
          <a
            href={anchorHref("#contact")}
            aria-label={content.availabilityLabel}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-1 text-[var(--color-paper-dim)] hover:text-[var(--color-paper)]"
          >
            <span className="open-to-work-led" aria-hidden="true" />
            <span className="hidden text-[0.625rem] font-bold uppercase tracking-[0.16em] md:inline">
              {content.availability}
            </span>
          </a>

          <div className="hidden md:block">
            <LocaleSwitch />
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--border)] font-mono text-sm text-[var(--color-paper)] md:hidden"
            aria-expanded={open}
            aria-controls="site-mobile-nav"
            aria-label={open ? content.closeMenu : content.openMenu}
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          ref={menuRef}
          id="site-mobile-nav"
          aria-label={content.navLabel}
          className="surface-dark border-t border-[var(--border)] md:hidden"
        >
          <ul className="container-custom flex flex-col py-2">
            {navigation.map((item) => (
              <li key={item.href} className="border-b border-[var(--border)] last:border-0">
                <a
                  href={anchorHref(item.href)}
                  className="block py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-paper)] hover:text-[var(--color-film-amber)]"
                  onClick={() => setOpen(false)}
                >
                  {item.label[locale]}
                </a>
              </li>
            ))}
          </ul>
          <div className="container-custom pb-4">
            <LocaleSwitch />
          </div>
        </nav>
      ) : null}
    </header>
  );
}

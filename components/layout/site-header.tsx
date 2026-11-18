"use client";

import { useEffect, useRef, useState } from "react";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { useLanguage } from "@/components/shared/language-provider";
import { headerContent } from "@/lib/content/header";
import { navigation } from "@/lib/content/navigation";
import { siteConfig } from "@/lib/content/site";

/** Paper header with a keyboard-accessible mobile menu. */
export function SiteHeader() {
  const { locale } = useLanguage();
  const content = headerContent[locale];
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
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border)] bg-[var(--color-paper)]">
      <div className="container-custom flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          className="font-serif text-2xl tracking-tight text-[var(--color-ink)] hover:text-[var(--color-safelight-deep)]"
          aria-label={`${siteConfig.name} — ${content.homeLabel}`}
        >
          {siteConfig.shortName}
          <span className="text-[var(--color-safelight)]" aria-hidden="true">
            .
          </span>
        </a>

        <nav aria-label={content.navLabel} className="hidden md:block">
          <ul className="flex items-center gap-6">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-[var(--text-secondary)] hover:text-[var(--color-safelight-deep)]"
                >
                  {item.label[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden md:block">
          <LocaleSwitch />
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--border)] font-mono text-sm text-[var(--color-ink)] md:hidden"
          aria-expanded={open}
          aria-controls="site-mobile-nav"
          aria-label={open ? content.closeMenu : content.openMenu}
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        </button>
      </div>

      {open ? (
        <nav
          ref={menuRef}
          id="site-mobile-nav"
          aria-label={content.navLabel}
          className="surface-paper border-t border-[var(--border)] md:hidden"
        >
          <ul className="container-custom flex flex-col py-2">
            {navigation.map((item) => (
              <li key={item.href} className="border-b border-[var(--border)] last:border-0">
                <a
                  href={item.href}
                  className="block py-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-ink)] hover:text-[var(--color-safelight-deep)]"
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

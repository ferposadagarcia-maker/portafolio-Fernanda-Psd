"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LanguageProvider, useLanguage } from "@/components/shared/language-provider";
import { projectCaseContent } from "@/lib/content/project-case";

interface ProjectCasePageShellProps {
  readonly children: ReactNode;
}

function Shell({ children }: ProjectCasePageShellProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];

  return (
    <>
      <a
        href="#case-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-[var(--color-paper)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[var(--color-darkroom)]"
      >
        {content.skip}
      </a>
      <SiteHeader />
      <main
        id="case-main"
        tabIndex={-1}
        className="container-custom min-h-screen pb-16 pt-24 outline-none md:pb-20 md:pt-28"
      >
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

/** Case pages need the shared language context without the home entry experience. */
export function ProjectCasePageShell({ children }: ProjectCasePageShellProps) {
  return (
    <LanguageProvider>
      <Shell>{children}</Shell>
    </LanguageProvider>
  );
}

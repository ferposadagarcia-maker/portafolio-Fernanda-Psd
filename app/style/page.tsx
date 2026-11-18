"use client";

import { DM_Mono, IBM_Plex_Mono } from "next/font/google";
import { LanguageProvider, useLanguage } from "@/components/shared/language-provider";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { SectionHeading } from "@/components/shared/section-heading";
import { navigation } from "@/lib/content/navigation";
import { styleContent } from "@/lib/content/style";

// TODO: borrar en Fase 6.
const unlockScroll = `document.documentElement.classList.remove("entry-active");`;

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const candidateFonts = [
  "var(--font-space-mono)",
  "var(--font-dm-mono)",
  "var(--font-ibm-plex-mono)",
] as const;

const swatches = [
  { name: "--color-darkroom", value: "var(--color-darkroom)" },
  { name: "--color-darkroom-raised", value: "var(--color-darkroom-raised)" },
  { name: "--color-darkroom-line", value: "var(--color-darkroom-line)" },
  { name: "--color-safelight", value: "var(--color-safelight)" },
  { name: "--color-safelight-deep", value: "var(--color-safelight-deep)" },
  { name: "--color-paper", value: "var(--color-paper)" },
  { name: "--color-paper-dim", value: "var(--color-paper-dim)" },
  { name: "--color-film-amber", value: "var(--color-film-amber)" },
  { name: "--color-grease-blue", value: "var(--color-grease-blue)" },
] as const;

function StylePreview() {
  const { locale } = useLanguage();
  const content = styleContent[locale];

  return (
    <div
      className={`${dmMono.variable} ${ibmPlexMono.variable} surface-dark min-h-screen pb-20 pt-28`}
    >
      <script dangerouslySetInnerHTML={{ __html: unlockScroll }} />

      <div className="container-custom space-y-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[var(--color-film-amber)]">
              {content.eyebrow}
            </p>
            <h1 className="mt-3">{content.title}</h1>
          </div>
          <LocaleSwitch />
        </div>

        <SectionHeading
          id="style-heading"
          index={content.sectionIndex}
          title={content.title}
          description={content.bodySample}
        />

        <section aria-labelledby="style-palette">
          <h2 id="style-palette" className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            {content.palette}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {swatches.map((swatch) => (
              <li key={swatch.name} className="min-w-0">
                <div
                  className="h-20 border border-[var(--border)]"
                  style={{ backgroundColor: swatch.value }}
                />
                <p className="mt-2 break-words font-mono text-[0.625rem] text-[var(--color-paper-dim)]">
                  {swatch.name}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="style-typography">
          <h2 id="style-typography" className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            {content.typography}
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <div>
              <span className="font-serif text-6xl leading-none">Aa</span>
              <p className="mt-2 font-mono text-xs">Instrument Serif</p>
            </div>
            <div>
              <span className="font-mono text-3xl font-bold leading-tight">Aa</span>
              <p className="mt-2 font-mono text-xs">Space Mono</p>
            </div>
            <div className="font-mono">
              <p className="text-base text-[var(--color-paper)]">{content.bodySample}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="style-candidates">
          <h2 id="style-candidates" className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            {content.candidates}
          </h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {candidateFonts.map((fontFamily, index) => (
              <article
                key={fontFamily}
                className="min-w-0 border border-[var(--border)] bg-[var(--color-darkroom-raised)] p-5"
                style={{ fontFamily }}
              >
                <p className="text-[0.625rem] font-bold uppercase tracking-[0.2em] text-[var(--color-film-amber)]">
                  {content.candidateNames[index]}
                </p>
                <nav aria-label={content.candidates} className="mt-4">
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[0.625rem] font-bold uppercase tracking-[0.18em] text-[var(--color-paper-dim)]">
                    {navigation.map((item) => (
                      <li key={item.href}>{item.label[locale]}</li>
                    ))}
                  </ul>
                </nav>
                <p className="mt-5 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[var(--color-paper)]">
                  {content.fontLabel}
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-paper-dim)]">
                  {content.fontSample}
                </p>
                <p className="mt-4 text-xs font-bold text-[var(--color-grease-blue)]">
                  {content.frameNumber}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="style-components">
          <h2 id="style-components" className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            {content.components}
          </h2>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              className="min-h-11 bg-[var(--color-safelight)] px-6 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-paper)] hover:bg-[var(--color-safelight-deep)]"
            >
              {content.primary}
            </button>
            <button
              type="button"
              className="min-h-11 border border-[var(--border)] px-6 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-paper)] hover:border-[var(--color-film-amber)] hover:text-[var(--color-film-amber)]"
            >
              {content.secondary}
            </button>
          </div>
        </section>

        <section aria-labelledby="style-surfaces">
          <h2 id="style-surfaces" className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            {content.surfaces}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="surface-paper border border-[var(--color-paper-dim)] p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]">
                {content.paper}
              </p>
              <p className="mt-3">{content.bodySample}</p>
            </div>
            <div className="surface-dark border border-[var(--border)] p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-paper-dim)]">
                {content.dark}
              </p>
              <p className="mt-3 text-[var(--color-paper)]">{content.bodySample}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function StylePage() {
  return (
    <LanguageProvider>
      <StylePreview />
    </LanguageProvider>
  );
}

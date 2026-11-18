"use client";

import { LanguageProvider, useLanguage } from "@/components/shared/language-provider";
import { LocaleSwitch } from "@/components/shared/locale-switch";
import { SectionHeading } from "@/components/shared/section-heading";
import { styleContent } from "@/lib/content/style";

// TODO: borrar en Fase 6.
const unlockScroll = `document.documentElement.classList.remove("entry-active");`;

const swatches = [
  { name: "--color-darkroom", value: "var(--color-darkroom)" },
  { name: "--color-safelight", value: "var(--color-safelight)" },
  { name: "--color-safelight-deep", value: "var(--color-safelight-deep)" },
  { name: "--color-paper", value: "var(--color-paper)" },
  { name: "--color-paper-dim", value: "var(--color-paper-dim)" },
  { name: "--color-ink", value: "var(--color-ink)" },
] as const;

function StylePreview() {
  const { locale } = useLanguage();
  const content = styleContent[locale];

  return (
    <div className="surface-paper min-h-screen pb-20 pt-28">
      <script dangerouslySetInnerHTML={{ __html: unlockScroll }} />

      <div className="container-custom space-y-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-[var(--color-safelight-deep)]">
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
          <h2 id="style-palette" className="font-mono text-sm uppercase tracking-[0.2em]">
            {content.palette}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {swatches.map((swatch) => (
              <li key={swatch.name} className="min-w-0">
                <div
                  className="h-24 border border-[var(--border)]"
                  style={{ backgroundColor: swatch.value }}
                />
                <p className="mt-2 break-words font-mono text-[0.625rem] text-[var(--text-secondary)]">
                  {swatch.name}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="style-typography">
          <h2 id="style-typography" className="font-mono text-sm uppercase tracking-[0.2em]">
            {content.typography}
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <div>
              <span className="font-serif text-6xl leading-none">Aa</span>
              <p className="mt-2 font-mono text-xs">Instrument Serif</p>
            </div>
            <div>
              <span className="font-sans text-3xl font-semibold leading-tight">Aa</span>
              <p className="mt-2 font-mono text-xs">Manrope</p>
            </div>
            <div>
              <span className="font-mono text-2xl leading-tight">01A / FRAME 03</span>
              <p className="mt-2 font-mono text-xs">ui-monospace</p>
            </div>
          </div>
          <p className="mt-6 max-w-xl text-base">{content.bodySample}</p>
        </section>

        <section aria-labelledby="style-components">
          <h2 id="style-components" className="font-mono text-sm uppercase tracking-[0.2em]">
            {content.components}
          </h2>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              className="min-h-11 bg-[var(--color-darkroom)] px-6 font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-paper)] hover:bg-[var(--color-safelight-deep)]"
            >
              {content.primary}
            </button>
            <button
              type="button"
              className="min-h-11 border border-[var(--color-ink)] px-6 font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink)] hover:border-[var(--color-safelight)] hover:text-[var(--color-safelight-deep)]"
            >
              {content.secondary}
            </button>
          </div>
        </section>

        <section aria-labelledby="style-surfaces">
          <h2 id="style-surfaces" className="font-mono text-sm uppercase tracking-[0.2em]">
            {content.surfaces}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="surface-paper border border-[var(--border)] p-8">
              <p className="font-mono text-xs uppercase tracking-[0.18em]">{content.paper}</p>
              <p className="mt-3">{content.bodySample}</p>
            </div>
            <div className="surface-dark p-8">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-paper-dim)]">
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

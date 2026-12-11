"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionReveal } from "@/components/shared/section-reveal";
import { contactContent, type ContactChannelKey } from "@/lib/content/contact";
import { siteConfig } from "@/lib/content/site";
import { LOCALES } from "@/lib/locale";

function resolveChannel(
  key: ContactChannelKey,
  emailSubject: string,
): { href: string; text: string; external: boolean } {
  if (key === "email") {
    return {
      href: `mailto:${siteConfig.email}?subject=${encodeURIComponent(emailSubject)}`,
      text: siteConfig.email,
      external: false,
    };
  }

  const link = siteConfig.links[key];
  return { href: link.href, text: link.label, external: true };
}

export function Contact() {
  const { locale } = useLanguage();
  const content = contactContent[locale];
  // El CV del idioma actual va primero.
  const cvLocales = [locale, ...LOCALES.filter((item) => item !== locale)];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <SectionReveal>
          <div className="relative overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--border)] bg-[var(--background-dark)] shadow-[var(--shadow-strong)]">
            <div
              className="light-leak pointer-events-none absolute inset-0 opacity-35"
              aria-hidden="true"
            />

            <div className="relative grid gap-12 p-7 md:grid-cols-12 md:gap-8 md:p-12 lg:p-14">
              <div className="min-w-0 md:col-span-7">
                <p className="flex items-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.28em] text-[var(--color-silver-halide)]">
                  <span
                    className="h-px w-8 shrink-0 bg-[var(--color-light-leak)]"
                    aria-hidden="true"
                  />
                  {content.index}
                </p>

                <h2
                  id="contact-title"
                  className="display-title mt-5 text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1] tracking-[-0.02em] text-[var(--color-paper)]"
                >
                  {content.title}
                </h2>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--color-paper-dim)]">
                  {content.description}
                </p>
              </div>

              <div className="min-w-0 md:col-span-5">
                <p className="text-[0.625rem] font-bold uppercase tracking-[0.26em] text-[var(--color-silver-halide)]">
                  {content.channelsLabel}
                </p>

                <ul className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                  {content.channels.map((channel) => {
                    const { href, text, external } = resolveChannel(
                      channel.key,
                      content.emailSubject,
                    );

                    return (
                      <li
                        key={channel.key}
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                      >
                        <span className="text-[0.625rem] font-bold uppercase tracking-[0.24em] text-[var(--color-silver-halide)]">
                          {channel.label}
                        </span>

                        <a
                          href={href}
                          {...(external
                            ? { target: "_blank", rel: "noreferrer noopener" }
                            : {})}
                          className="min-w-0 break-all text-sm text-[var(--color-paper)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:text-[var(--color-film-amber)] hover:decoration-[var(--color-film-amber)]"
                        >
                          {text}
                          {external ? (
                            <>
                              {" "}
                              <span aria-hidden="true">↗</span>
                              <span className="sr-only">{content.newTab}</span>
                            </>
                          ) : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>

                <p className="mt-8 text-[0.625rem] font-bold uppercase tracking-[0.26em] text-[var(--color-silver-halide)]">
                  {content.cvLabel}
                </p>

                <ul className="mt-4 flex flex-col gap-3">
                  {cvLocales.map((cvLocale, index) => (
                    <li key={cvLocale} className="min-w-0">
                      <a
                        href={siteConfig.cv[cvLocale]}
                        download
                        className={
                          index === 0
                            ? "inline-flex w-full items-center justify-between gap-3 border border-[var(--color-safelight)] bg-[var(--color-safelight)] px-4 py-3 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-[var(--color-paper)] transition-colors hover:border-[var(--color-film-amber)] hover:bg-transparent hover:text-[var(--color-film-amber)]"
                            : "inline-flex w-full items-center justify-between gap-3 border border-[var(--border)] px-4 py-3 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-[var(--color-paper)] transition-colors hover:border-[var(--color-film-amber)] hover:text-[var(--color-film-amber)]"
                        }
                      >
                        <span>{content.cvDownloads[cvLocale]}</span>
                        <span className="text-[var(--color-silver-halide)]" aria-hidden="true">
                          {content.cvNote} ↓
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

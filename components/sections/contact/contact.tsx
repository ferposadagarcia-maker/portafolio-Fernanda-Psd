"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { SectionReveal } from "@/components/shared/section-reveal";
import { siteConfig } from "@/lib/content/site";
import { contactContent, type ContactChannelKey } from "./contact-content";

function resolveChannelHref(key: ContactChannelKey): string | null {
  if (key === "email") {
    return siteConfig.email ? `mailto:${siteConfig.email}` : null;
  }

  return (
    siteConfig.links.find((link) => link.label.toLowerCase() === key)?.href ?? null
  );
}

export function Contact() {
  const { locale } = useLanguage();
  const content = contactContent[locale];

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
                  className="display-condensed mt-5 text-[clamp(2.75rem,6vw,5rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[var(--color-paper)]"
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
                    const href = resolveChannelHref(channel.key);

                    return (
                      <li
                        key={channel.key}
                        className="flex items-center justify-between gap-4 py-4"
                      >
                        <span className="text-sm text-[var(--color-paper)]">
                          {channel.label}
                        </span>

                        {href ? (
                          <a
                            href={href}
                            {...(href.startsWith("mailto:")
                              ? {}
                              : { target: "_blank", rel: "noreferrer noopener" })}
                            className="text-[0.625rem] font-bold uppercase tracking-[0.24em] text-[var(--color-paper)] transition-colors hover:text-[var(--color-film-amber)]"
                          >
                            {locale === "es" ? "Abrir" : "Open"}{" "}
                            <span aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <span className="text-[0.625rem] uppercase tracking-[0.24em] text-[var(--color-silver-halide)]">
                            {content.pending}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}

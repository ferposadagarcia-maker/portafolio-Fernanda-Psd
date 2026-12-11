"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { SectionHeading } from "@/components/shared/section-heading";
import { SectionReveal } from "@/components/shared/section-reveal";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { skillsContent } from "@/lib/content/skills";

/**
 * Skills como tira de prueba de exposición: cada franja empieza en negativo y
 * se revela a positivo (solo cambia la opacidad de una capa invertida).
 * - Con cursor: se revela al pasar el cursor o al usar el botón.
 * - Sin cursor (táctil): se revela sola al entrar en pantalla.
 * - Movimiento reducido: todo se ve revelado desde el inicio.
 * Una franja revelada se queda revelada.
 */
export function TechStack() {
  const { locale } = useLanguage();
  const content = skillsContent[locale];
  const prefersReducedMotion = useReducedMotion();
  const noHover = useMediaQuery("(hover: none)");
  const [developed, setDeveloped] = useState<ReadonlySet<number>>(() => new Set());
  const bandRefs = useRef<(HTMLElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);

  const develop = useCallback((index: number) => {
    setDeveloped((current) => {
      if (current.has(index)) return current;
      const next = new Set(current);
      next.add(index);
      return next;
    });
  }, []);

  // En pantallas táctiles no hay hover: cada franja se revela al aparecer.
  useEffect(() => {
    if (!noHover || prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.band);
          develop(index);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.6 },
    );

    for (const band of bandRefs.current) {
      if (band) observer.observe(band);
    }

    return () => observer.disconnect();
  }, [noHover, prefersReducedMotion, develop]);

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="scroll-mt-32 border-t border-[var(--border)] md:scroll-mt-24"
    >
      <div className="container-custom py-20 md:py-28">
        <SectionReveal>
          <SectionHeading
            id="stack-title"
            index={content.index}
            title={content.title}
            description={content.description}
          />
        </SectionReveal>

        <SectionReveal className="mt-14" delay={0.08}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-3 text-[0.625rem] font-bold uppercase tracking-[0.24em] text-[var(--color-paper-dim)]">
            <span>{content.stripLabel}</span>
            <span className="flex items-center gap-2">
              <span
                className="size-1.5 rounded-full bg-[var(--color-lamp-on)]"
                aria-hidden="true"
              />
              {content.hereLegend}
            </span>
          </div>

          <ol className="grid gap-px overflow-hidden border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
            {content.bands.map((band, index) => {
              const isDeveloped = prefersReducedMotion || developed.has(index);
              const titleId = `skills-band-${index}`;

              return (
                <li
                  key={band.exposure}
                  ref={(node) => {
                    bandRefs.current[index] = node;
                  }}
                  data-band={index}
                  data-developed={isDeveloped}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") develop(index);
                  }}
                  className="relative isolate min-w-0 p-6 md:p-7"
                  style={{
                    // Más tiempo de exposición, papel más oscuro, como en una tira real.
                    backgroundColor: `color-mix(in srgb, var(--color-safelight-deep) ${6 + index * 4}%, var(--color-darkroom-raised))`,
                  }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      id={titleId}
                      ref={(node) => {
                        titleRefs.current[index] = node;
                      }}
                      tabIndex={-1}
                      className="text-[0.6875rem] font-bold uppercase tracking-[0.26em] text-[var(--color-film-amber)] outline-none"
                    >
                      {band.label}
                    </h3>
                    <span
                      className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-paper-dim)]"
                      aria-hidden="true"
                    >
                      {band.exposure}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-3" aria-labelledby={titleId}>
                    {band.items.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0"
                      >
                        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-paper)]">
                          {item.name}
                          {item.here ? (
                            <>
                              <span
                                className="size-1.5 shrink-0 rounded-full bg-[var(--color-lamp-on)]"
                                aria-hidden="true"
                              />
                              <span className="sr-only">({content.hereLegend})</span>
                            </>
                          ) : null}
                        </span>
                        <span className="text-right text-[0.6875rem] text-[var(--color-paper-dim)]">
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {prefersReducedMotion ? null : (
                    <>
                      {/* Capa negativa: invierte la franja con la máscara naranja de un negativo de color. */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 bg-[var(--color-film-amber)] mix-blend-difference transition-opacity duration-700 ease-out"
                        style={{ opacity: isDeveloped ? 0 : 1 }}
                      />
                      {isDeveloped ? null : (
                        <button
                          type="button"
                          onClick={() => {
                            develop(index);
                            titleRefs.current[index]?.focus();
                          }}
                          className="absolute right-4 bottom-4 z-20 border border-[var(--color-darkroom)] px-3 py-1.5 text-[0.625rem] font-bold uppercase tracking-[0.22em] text-[var(--color-darkroom)] opacity-0 transition-opacity focus-visible:opacity-100"
                        >
                          {content.revealHint} · {band.label}
                        </button>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ol>

          <dl className="mt-6 grid gap-x-10 gap-y-2 text-sm sm:grid-cols-2">
            {content.extras.map((extra) => (
              <div key={extra.label} className="flex flex-wrap gap-x-3">
                <dt className="text-[0.625rem] font-bold uppercase tracking-[0.24em] leading-5 text-[var(--color-paper-dim)]">
                  {extra.label}
                </dt>
                <dd className="text-[var(--color-paper)]">{extra.value}</dd>
              </div>
            ))}
          </dl>
        </SectionReveal>
      </div>
    </section>
  );
}

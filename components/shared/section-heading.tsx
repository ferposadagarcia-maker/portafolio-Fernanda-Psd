import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Accessible id for the heading, used by the section's aria-labelledby. */
  id?: string;
  /** Editorial section index, e.g. "02 — Work". */
  index: string;
  title: ReactNode;
  description?: string;
  className?: string;
}

/**
 * Shared editorial heading. The index is rendered as a film-edge code in the
 * mono font, next to the title.
 */
export function SectionHeading({
  id,
  index,
  title,
  description,
  className = "",
}: SectionHeadingProps) {
  const [number, ...labelParts] = index.split(" — ");
  const label = labelParts.join(" — ").trim();

  return (
    <div className={`grid gap-6 md:grid-cols-12 md:items-end md:gap-8 ${className}`}>
      <div className="min-w-0 md:col-span-7">
        <p className="flex items-center gap-3 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[var(--color-film-amber)]">
          <span className="h-px w-8 shrink-0 bg-[var(--color-safelight)]" aria-hidden="true" />
          <span>({number.trim()})</span>
          {label ? <span className="text-[var(--color-paper-dim)]">{label}</span> : null}
        </p>
        <h2
          id={id}
          className="display-condensed mt-5 max-w-2xl text-[clamp(2.25rem,5vw,4.25rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]"
        >
          {title}
        </h2>
      </div>

      {description ? (
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] md:col-span-5 md:justify-self-end md:text-right">
          {description}
        </p>
      ) : null}
    </div>
  );
}

import type { CSSProperties } from "react";
import styles from "./light-leak.module.css";

export type LightLeakVariant =
  | "corner-tl"
  | "corner-tr"
  | "corner-bl"
  | "corner-br"
  | "streak"
  | "bands"
  | "redbars"
  | "edge";

interface LightLeakProps {
  readonly variant: LightLeakVariant;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly eager?: boolean;
}

const TEXTURES: Readonly<Record<LightLeakVariant, string>> = {
  "corner-tl": "/images/leaks/leak-corner-tl.webp",
  "corner-tr": "/images/leaks/leak-corner-tr.webp",
  "corner-bl": "/images/leaks/leak-corner-bl.webp",
  "corner-br": "/images/leaks/leak-corner-br.webp",
  streak: "/images/leaks/leak-streak.webp",
  bands: "/images/leaks/leak-bands.webp",
  redbars: "/images/leaks/leak-redbars.webp",
  edge: "/images/leaks/leak-edge.webp",
};

/** Destello analígico recortado de una textura WebP con alfa; sin degradados ni blend modes. */
export function LightLeak({ variant, className = "", style, eager = false }: LightLeakProps) {
  return (
    <span
      className={`${styles.leak} ${styles[variant]} ${className}`}
      style={style}
      data-leak-variant={variant}
      aria-hidden="true"
    >
      {/* Textura decorativa: no necesita el pipeline de next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- textura decorativa con alfa */}
      <img
        src={TEXTURES[variant]}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={styles.texture}
      />
    </span>
  );
}

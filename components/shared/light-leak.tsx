import type { CSSProperties } from "react";
import styles from "./light-leak.module.css";

export type LightLeakDirection = "left" | "right" | "bottom-streak" | "top-corner";

interface LightLeakProps {
  readonly direction: LightLeakDirection;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** Fuga iridiscente reutilizable: degradados, núcleo cálido y polvo estático. */
export function LightLeak({ direction, className = "", style }: LightLeakProps) {
  return (
    <span
      className={`${styles.leak} ${styles[direction]} ${className}`}
      style={style}
      data-leak-direction={direction}
      aria-hidden="true"
    >
      <span className={styles.wash} />
      <span className={styles.core} />
      <span className={styles.tint} />
      <span className={styles.dust} />
    </span>
  );
}

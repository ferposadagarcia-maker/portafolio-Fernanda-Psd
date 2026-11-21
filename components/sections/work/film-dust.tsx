import styles from "./film-dust.module.css";

interface FilmDustProps {
  readonly variant?: number;
  readonly faint?: boolean;
}

/** Polvo y rayones estáticos sobre la base de película; nunca recibe puntero ni foco. */
export function FilmDust({ variant = 0, faint = false }: FilmDustProps) {
  return (
    <span
      className={styles.dust}
      data-film-dust
      data-variant={variant % 5}
      data-faint={faint ? "true" : undefined}
      aria-hidden="true"
    >
      <span className={styles.scratch} data-scratch="0" />
      <span className={styles.scratch} data-scratch="1" />
    </span>
  );
}

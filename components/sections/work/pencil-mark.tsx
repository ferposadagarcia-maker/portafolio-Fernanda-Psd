import styles from "./work.module.css";

type MarkTone = "red" | "blue" | "intro";

interface PencilMarkProps {
  readonly variant?: number;
  readonly tone?: MarkTone;
  readonly className?: string;
}

const RED_PATHS: readonly string[] = [
  "M12 56C7 33 24 13 51 10C81 7 108 21 112 47C116 74 96 98 66 100C35 102 15 83 12 56Z",
  "M10 51C14 26 35 12 60 11C89 10 110 29 111 55C112 81 91 99 61 101C31 102 7 81 10 51Z",
  "M14 58C10 31 28 14 55 9C84 4 109 23 112 50C115 78 94 100 63 101C34 102 17 84 14 58Z",
  "M11 54C9 29 30 11 58 12C87 13 110 27 111 53C112 80 90 98 60 99C32 100 13 80 11 54Z",
];

const BLUE_PATH =
  "M19 60C10 38 29 18 55 14C84 10 109 27 110 53C111 79 87 98 57 96C34 94 24 81 19 60Z";
const INTRO_PATH =
  "M16 53C8 29 30 9 59 8C89 7 114 25 113 53C112 82 89 102 59 101C30 100 20 80 16 53Z";

/** Hand-drawn ovals; the doubled path reads like wax pencil rather than a clean vector. */
export function PencilMark({ variant = 0, tone = "red", className = "" }: PencilMarkProps) {
  const path =
    tone === "blue" ? BLUE_PATH : tone === "intro" ? INTRO_PATH : RED_PATHS[variant % RED_PATHS.length];
  const toneClass = tone === "blue" ? styles.blueMark : tone === "intro" ? styles.introMark : styles.redMark;

  return (
    <svg
      className={`${styles.mark} ${toneClass} ${className}`}
      viewBox="0 0 120 110"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className={styles.pencilPath} pathLength={1} d={path} />
      <path className={`${styles.pencilPath} ${styles.markEcho}`} pathLength={1} d={path} transform="translate(1.5 -1)" />
    </svg>
  );
}

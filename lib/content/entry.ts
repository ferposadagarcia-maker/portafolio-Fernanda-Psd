import type { Locale } from "@/lib/locale";

export interface EntryCopy {
  readonly kicker: string;
  readonly title: readonly [string, string];
  readonly enter: string;
  readonly hint: string;
  readonly cursor: string;
  readonly skip: string;
  readonly rail: string;
  readonly footerLeft: string;
  readonly footerCenter: string;
  readonly footerRight: string;
}

export const entryContent = {
  en: {
    kicker: "Optical study / 01",
    title: ["Organic", "Optics"],
    enter: "Enter",
    hint: "Click to open",
    cursor: "OPEN",
    skip: "Skip intro",
    rail: "35mm — silver halide — no. 01",
    footerLeft: "Analog optics / digital nature",
    footerCenter: "Warm paper — soft rose — amber",
    footerRight: "MMXXVI",
  },
  es: {
    kicker: "Estudio óptico / 01",
    title: ["Óptica", "Orgánica"],
    enter: "Entrar",
    hint: "Haz clic para explorar",
    cursor: "OPEN",
    skip: "Omitir intro",
    rail: "35mm — haluro de plata — n.º 01",
    footerLeft: "Óptica analógica / naturaleza digital",
    footerCenter: "Papel cálido — rosa suave — ámbar",
    footerRight: "MMXXVI",
  },
} as const satisfies Record<Locale, EntryCopy>;

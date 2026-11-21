import type { Locale } from "@/lib/locale";

interface WorkCopy {
  index: string;
  title: string;
  description: string;
  filmPrint: string;
  frameNumberPrefix: string;
  introFrame: string;
  viewCasePrefix: string;
  viewCaseHint: string;
  summaryLabel: string;
}

export const workContent = {
  en: {
    index: "03 — Work",
    title: "Selected work",
    description:
      "Four developed frames among rejects and pencil marks. The red circles are the ones worth a second look.",
    filmPrint: "MOO FILM 400",
    frameNumberPrefix: "▸",
    introFrame: "HI, I'M FER.",
    viewCasePrefix: "View case:",
    viewCaseHint: "VIEW CASE",
    summaryLabel: "Projects on this contact sheet",
  },
  es: {
    index: "03 — Proyectos",
    title: "Trabajo seleccionado",
    description:
      "Cuatro fotogramas revelados entre descartes y marcas de lápiz. Los círculos rojos son los que merecen una segunda mirada.",
    filmPrint: "MOO FILM 400",
    frameNumberPrefix: "▸",
    introFrame: "HOLA, SOY FER.",
    viewCasePrefix: "Ver caso:",
    viewCaseHint: "VER CASO",
    summaryLabel: "Proyectos en esta hoja de contactos",
  },
} as const satisfies Record<Locale, WorkCopy>;

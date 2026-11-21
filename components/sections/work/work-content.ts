import type { Locale } from "@/lib/locale";

interface WorkCopy {
  index: string;
  title: string;
  description: string;
  filmEdge: string;
  filmPrint: string;
  frameNumberPrefix: string;
  introFrame: string;
  viewCasePrefix: string;
  viewCaseHint: string;
  summaryLabel: string;
  doubleExposureLabel: string;
  rejectFrameLabel: string;
  muuText: string;
}

export const workContent = {
  en: {
    index: "03 — Work",
    title: "Selected work",
    description:
      "Four developed frames among rejects and pencil marks. The red circles are the ones worth a second look.",
    filmEdge: "FERROCHROME 400 · MUUU-FILM · SAFETY FILM",
    filmPrint: "FERROCHROME 400 ▸ MUUU-FILM ▸ SAFETY FILM",
    frameNumberPrefix: "▸",
    introFrame: "HI, I'M FER.",
    viewCasePrefix: "View case:",
    viewCaseHint: "VIEW CASE",
    summaryLabel: "Projects on this contact sheet",
    doubleExposureLabel: "Double exposure frame",
    rejectFrameLabel: "Rejected frame",
    muuText: "MUUU.",
  },
  es: {
    index: "03 — Proyectos",
    title: "Trabajo seleccionado",
    description:
      "Cuatro fotogramas revelados entre descartes y marcas de lápiz. Los círculos rojos son los que merecen una segunda mirada.",
    filmEdge: "FERROCHROME 400 · MUUU-FILM · SAFETY FILM",
    filmPrint: "FERROCHROME 400 ▸ MUUU-FILM ▸ SAFETY FILM",
    frameNumberPrefix: "▸",
    introFrame: "HOLA, SOY FER.",
    viewCasePrefix: "Ver caso:",
    viewCaseHint: "VER CASO",
    summaryLabel: "Proyectos en esta hoja de contactos",
    doubleExposureLabel: "Fotograma de doble exposición",
    rejectFrameLabel: "Fotograma descartado",
    muuText: "MUUU.",
  },
} as const satisfies Record<Locale, WorkCopy>;

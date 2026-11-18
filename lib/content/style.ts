import type { Locale } from "@/lib/locale";

export interface StyleCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly sectionIndex: string;
  readonly palette: string;
  readonly typography: string;
  readonly candidates: string;
  readonly components: string;
  readonly surfaces: string;
  readonly primary: string;
  readonly secondary: string;
  readonly paper: string;
  readonly dark: string;
  readonly bodySample: string;
  readonly fontLabel: string;
  readonly fontSample: string;
  readonly frameNumber: string;
  readonly candidateNames: readonly string[];
}

export const styleContent: Record<Locale, StyleCopy> = {
  en: {
    eyebrow: "Fase 01 — Visual system",
    title: "Darkroom style check",
    sectionIndex: "01 — Style",
    palette: "Palette",
    typography: "Typography",
    candidates: "Font candidates",
    components: "Components",
    surfaces: "Surfaces",
    primary: "Primary button",
    secondary: "Secondary button",
    paper: "Photographic copy",
    dark: "Dark surface",
    bodySample: "The site lives in the darkroom. Cream is reserved for type and photographic copies.",
    fontLabel: "LABEL / 01",
    fontSample: "The darkroom holds its breath.\nRed light touches the paper.\nAn image appears, slowly.",
    frameNumber: "12A",
    candidateNames: ["Space Mono", "DM Mono", "IBM Plex Mono"],
  },
  es: {
    eyebrow: "Fase 01 — Sistema visual",
    title: "Revisión del estilo cuarto oscuro",
    sectionIndex: "01 — Estilo",
    palette: "Paleta",
    typography: "Tipografía",
    candidates: "Candidatas de fuente",
    components: "Componentes",
    surfaces: "Superficies",
    primary: "Botón primario",
    secondary: "Botón secundario",
    paper: "Copia fotográfica",
    dark: "Superficie oscura",
    bodySample: "El sitio vive en el cuarto oscuro. El crema se reserva para el texto y las copias.",
    fontLabel: "ETIQUETA / 01",
    fontSample: "El cuarto oscuro contiene el aire.\nLa luz roja toca el papel.\nUna imagen aparece, despacio.",
    frameNumber: "12A",
    candidateNames: ["Space Mono", "DM Mono", "IBM Plex Mono"],
  },
};

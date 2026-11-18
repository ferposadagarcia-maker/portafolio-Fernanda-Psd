import type { Locale } from "@/lib/locale";

export interface StyleCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly sectionIndex: string;
  readonly palette: string;
  readonly typography: string;
  readonly components: string;
  readonly surfaces: string;
  readonly primary: string;
  readonly secondary: string;
  readonly paper: string;
  readonly dark: string;
  readonly bodySample: string;
}

export const styleContent: Record<Locale, StyleCopy> = {
  en: {
    eyebrow: "Fase 01 — Visual system",
    title: "Darkroom style check",
    sectionIndex: "01 — Style",
    palette: "Palette",
    typography: "Typography",
    components: "Components",
    surfaces: "Surfaces",
    primary: "Primary button",
    secondary: "Secondary button",
    paper: "Paper surface",
    dark: "Dark surface",
    bodySample: "Daylight on cream paper. The darkroom appears in small red-lit sections.",
  },
  es: {
    eyebrow: "Fase 01 — Sistema visual",
    title: "Revisión del estilo cuarto oscuro",
    sectionIndex: "01 — Estilo",
    palette: "Paleta",
    typography: "Tipografía",
    components: "Componentes",
    surfaces: "Superficies",
    primary: "Botón primario",
    secondary: "Botón secundario",
    paper: "Superficie papel",
    dark: "Superficie oscura",
    bodySample: "Luz de día sobre papel crema. El cuarto oscuro aparece en secciones puntuales.",
  },
};

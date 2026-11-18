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
  readonly displayIndex: string;
  readonly projectsTitle: string;
  readonly projectsSubtitle: string;
  readonly nameFirst: string;
  readonly nameSecond: string;
  readonly displayCandidateNames: readonly string[];
}

export const styleContent: Record<Locale, StyleCopy> = {
  en: {
    eyebrow: "Fase 01 — Visual system",
    title: "Darkroom style check",
    sectionIndex: "01 — Style",
    palette: "Palette",
    typography: "Typography",
    candidates: "Display font candidates",
    components: "Components",
    surfaces: "Surfaces",
    primary: "Primary button",
    secondary: "Secondary button",
    paper: "Photographic copy",
    dark: "Dark surface",
    bodySample: "The site lives in the darkroom. Cream is reserved for type and photographic copies.",
    displayIndex: "01 — Projects",
    projectsTitle: "Selected projects",
    projectsSubtitle: "A quiet index of recent work, developed between red light and paper.",
    nameFirst: "Fernanda",
    nameSecond: "Posada.",
    displayCandidateNames: ["Archivo", "League Gothic", "Space Grotesk Bold", "Space Mono Bold"],
  },
  es: {
    eyebrow: "Fase 01 — Sistema visual",
    title: "Revisión del estilo cuarto oscuro",
    sectionIndex: "01 — Estilo",
    palette: "Paleta",
    typography: "Tipografía",
    candidates: "Candidatas para títulos",
    components: "Componentes",
    surfaces: "Superficies",
    primary: "Botón primario",
    secondary: "Botón secundario",
    paper: "Copia fotográfica",
    dark: "Superficie oscura",
    bodySample: "El sitio vive en el cuarto oscuro. El crema se reserva para el texto y las copias.",
    displayIndex: "01 — Proyectos",
    projectsTitle: "Proyectos seleccionados",
    projectsSubtitle: "Un índice tranquilo de trabajo reciente, desarrollado entre luz roja y papel.",
    nameFirst: "Fernanda",
    nameSecond: "Posada.",
    displayCandidateNames: ["Archivo", "League Gothic", "Space Grotesk Bold", "Space Mono Bold"],
  },
};

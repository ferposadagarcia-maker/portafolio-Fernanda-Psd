import type { Locale } from "@/lib/locale";

interface HeroCopy {
  sectionLabel: string;
  role: readonly string[];
  description: string;
  primaryCta: string;
  secondaryCta: string;
  scrollHint: string;
  visual: {
    frameLabel: string;
    photogramAlt: string;
  };
}

export const heroContent = {
  en: {
    sectionLabel: "01 — Introduction",
    role: ["Full Stack Developer", "Frontend Focused"],
    description: "I build digital experiences where logic meets creativity.",
    primaryCta: "Explore projects",
    secondaryCta: "Get in touch",
    scrollHint: "Scroll to explore",
    visual: {
      frameLabel: "FRAME 01",
      photogramAlt:
        "Black and white photogram with a branch, a window with code, a film strip and a diaphragm",
    },
  },
  es: {
    sectionLabel: "01 — Introducción",
    role: ["Desarrolladora Full Stack", "Enfoque Frontend"],
    description: "Construyo experiencias digitales donde la lógica se encuentra con la creatividad.",
    primaryCta: "Explorar proyectos",
    secondaryCta: "Contacto",
    scrollHint: "Desliza para explorar",
    visual: {
      frameLabel: "FRAME 01",
      photogramAlt:
        "Fotograma en blanco y negro con una rama, una ventana con código, una tira de película y un diafragma",
    },
  },
} as const satisfies Record<Locale, HeroCopy>;

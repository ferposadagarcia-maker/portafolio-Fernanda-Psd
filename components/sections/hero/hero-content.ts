import type { Locale } from "@/lib/locale";

interface HeroCopy {
  sectionLabel: string;
  role: readonly string[];
  description: string;
  primaryCta: string;
  secondaryCta: string;
  scrollHint: string;
  visual: {
    eyebrow: string;
    caption: string;
    status: string;
    year: string;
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
      eyebrow: "Chaotic Nature",
      caption: "Editorial image",
      status: "Coming soon",
      year: "MMXXVI",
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
      eyebrow: "Chaotic Nature",
      caption: "Imagen editorial",
      status: "Próximamente",
      year: "MMXXVI",
    },
  },
} as const satisfies Record<Locale, HeroCopy>;

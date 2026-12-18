import type { Locale } from "@/lib/locale";

interface HeroCopy {
  name: readonly [string, string];
  sectionLabel: string;
  role: string;
  description: string;
  focusHint: string;
  touchFocusHint: string;
  primaryCta: string;
  primaryArrow: string;
  secondaryCta: string;
  hud: {
    frame: string;
    focus: string;
    scroll: string;
    scrollArrow: string;
  };
  settings: readonly {
    value: string;
    label: string;
  }[];
}

export const heroContent = {
  en: {
    name: ["FERNANDA", "POSADA."],
    sectionLabel: "01 — Introduction",
    role: "Full Stack Developer · Frontend Focused",
    description: "I build digital experiences where logic meets creativity.",
    focusHint: "MOVE YOUR CURSOR TO FOCUS",
    touchFocusHint: "TAP THE NAME TO FOCUS",
    primaryCta: "Explore projects",
    primaryArrow: "↘",
    secondaryCta: "Get in touch",
    hud: {
      frame: "FRAME 01 / 36",
      focus: "AF-C",
      scroll: "SCROLL",
      scrollArrow: "↓",
    },
    settings: [
      { value: "f/2.8", label: "REACT" },
      { value: "1/250", label: "TYPESCRIPT" },
      { value: "ISO 800", label: "NEXT.JS" },
      { value: "WB 5600", label: "TAILWIND" },
    ],
  },
  es: {
    name: ["FERNANDA", "POSADA."],
    sectionLabel: "01 — Introducción",
    role: "Desarrolladora Full Stack · Enfoque Frontend",
    description:
      "Construyo experiencias digitales donde la lógica se encuentra con la creatividad.",
    focusHint: "MUEVE EL CURSOR PARA ENFOCAR",
    touchFocusHint: "TOCA EL NOMBRE PARA ENFOCAR",
    primaryCta: "Explorar proyectos",
    primaryArrow: "↘",
    secondaryCta: "Contacto",
    hud: {
      frame: "FRAME 01 / 36",
      focus: "AF-C",
      scroll: "SCROLL",
      scrollArrow: "↓",
    },
    settings: [
      { value: "f/2.8", label: "REACT" },
      { value: "1/250", label: "TYPESCRIPT" },
      { value: "ISO 800", label: "NEXT.JS" },
      { value: "WB 5600", label: "TAILWIND" },
    ],
  },
} as const satisfies Record<Locale, HeroCopy>;

export type Locale = "en" | "es";

export const heroContent = {
  en: {
    nav: {
      work: "Work",
      about: "About",
      contact: "Contact",
    },
    description: "I build digital experiences where logic meets creativity.",
    role: ["Full Stack Developer", "Frontend Focused"],
    sectionLabel: "01 — Introduction",
    explore: "Explore",
  },
  es: {
    nav: {
      work: "Proyectos",
      about: "Sobre mí",
      contact: "Contacto",
    },
    description: "Construyo experiencias digitales donde la lógica se encuentra con la creatividad.",
    role: ["Desarrolladora Full Stack", "Enfoque Frontend"],
    sectionLabel: "01 — Introducción",
    explore: "Explorar",
  },
} as const;
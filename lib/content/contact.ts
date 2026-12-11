import type { Locale } from "@/lib/locale";

export type ContactChannelKey = "email" | "github" | "linkedin";

interface ContactCopy {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly channelsLabel: string;
  readonly channels: readonly { readonly key: ContactChannelKey; readonly label: string }[];
  /** Asunto del borrador de correo (mailto). */
  readonly emailSubject: string;
  readonly cvLabel: string;
  readonly cvDownloads: Readonly<Record<Locale, string>>;
  readonly cvNote: string;
  readonly newTab: string;
}

export const contactContent = {
  en: {
    index: "05 — Contact",
    title: "Let's talk.",
    description:
      "I'm looking for my first role as a frontend or full-stack developer, remote, hybrid or on-site. If you have a project, a team or just a question, my inbox is open.",
    channelsLabel: "Channels",
    channels: [
      { key: "email", label: "Email" },
      { key: "linkedin", label: "LinkedIn" },
      { key: "github", label: "GitHub" },
    ],
    emailSubject: "Hi Fer — about your portfolio",
    cvLabel: "Résumé",
    cvDownloads: {
      en: "Download CV (English)",
      es: "Download CV (Spanish)",
    },
    cvNote: "PDF",
    newTab: "(opens in a new tab)",
  },
  es: {
    index: "05 — Contacto",
    title: "Hablemos.",
    description:
      "Busco mi primer trabajo como desarrolladora frontend o full stack, en remoto, híbrido o presencial. Si tienes un proyecto, un equipo o una pregunta, mi bandeja está abierta.",
    channelsLabel: "Canales",
    channels: [
      { key: "email", label: "Email" },
      { key: "linkedin", label: "LinkedIn" },
      { key: "github", label: "GitHub" },
    ],
    emailSubject: "Hola Fer — sobre tu portafolio",
    cvLabel: "Currículum",
    cvDownloads: {
      es: "Descargar CV (español)",
      en: "Descargar CV (inglés)",
    },
    cvNote: "PDF",
    newTab: "(se abre en otra pestaña)",
  },
} as const satisfies Record<Locale, ContactCopy>;

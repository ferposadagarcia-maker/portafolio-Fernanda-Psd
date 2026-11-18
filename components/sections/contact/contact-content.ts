import type { Locale } from "@/lib/locale";

export type ContactChannelKey = "email" | "github" | "linkedin";

interface ContactCopy {
  index: string;
  title: string;
  description: string;
  channelsLabel: string;
  pending: string;
  channels: readonly { readonly key: ContactChannelKey; readonly label: string }[];
}

export const contactContent = {
  en: {
    index: "05 — Contact",
    title: "Let's talk.",
    description:
      "This portfolio is still taking shape. Email and professional links will appear here once they are confirmed.",
    channelsLabel: "Channels",
    pending: "Pending",
    channels: [
      { key: "email", label: "Email" },
      { key: "github", label: "GitHub" },
      { key: "linkedin", label: "LinkedIn" },
    ],
  },
  es: {
    index: "05 — Contacto",
    title: "Hablemos.",
    description:
      "Este portfolio todavía está tomando forma. El correo y los enlaces profesionales aparecerán aquí cuando estén confirmados.",
    channelsLabel: "Canales",
    pending: "Pendiente",
    channels: [
      { key: "email", label: "Email" },
      { key: "github", label: "GitHub" },
      { key: "linkedin", label: "LinkedIn" },
    ],
  },
} as const satisfies Record<Locale, ContactCopy>;

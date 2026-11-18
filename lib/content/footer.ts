import type { Locale } from "@/lib/locale";

export interface FooterCopy {
  readonly rights: string;
  readonly contact: string;
}

export const footerContent: Record<Locale, FooterCopy> = {
  en: {
    rights: "All rights reserved",
    contact: "Get in touch",
  },
  es: {
    rights: "Todos los derechos reservados",
    contact: "Contacto",
  },
};

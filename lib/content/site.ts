import type { Locale } from "@/lib/locale";

interface SiteLink {
  readonly label: string;
  readonly href: string;
}

interface SiteConfig {
  readonly name: string;
  readonly shortName: string;
  readonly brand: string;
  readonly role: string;
  readonly focus: string;
  /** Datos de contacto confirmados por Fer (4-dic-2026). No inventar otros. */
  readonly email: string;
  readonly links: {
    readonly github: SiteLink;
    readonly linkedin: SiteLink;
  };
  /** CV descargable por idioma, en public/cv/. */
  readonly cv: Readonly<Record<Locale, string>>;
}

export const siteConfig: SiteConfig = {
  name: "Fernanda Posada",
  shortName: "Fer",
  brand: "Fernanda Posada — Full Stack Developer, Frontend Focused",
  role: "Full Stack Developer",
  focus: "Frontend Focused",
  email: "ferposadagarcia@gmail.com",
  links: {
    github: {
      label: "github.com/ferposadagarcia-maker",
      href: "https://github.com/ferposadagarcia-maker",
    },
    linkedin: {
      label: "in/fernanda-posada-garcia",
      href: "https://www.linkedin.com/in/fernanda-posada-garcia/",
    },
  },
  cv: {
    es: "/cv/fernanda-posada-cv-es.pdf",
    en: "/cv/fernanda-posada-cv-en.pdf",
  },
};

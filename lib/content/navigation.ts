import type { Locale } from "@/lib/locale";

export interface NavigationItem {
  readonly href: string;
  readonly label: Readonly<Record<Locale, string>>;
}

/**
 * Single source of truth for the page anchors. Header and any future navigation
 * read the same list, so labels and destinations never drift apart.
 */
export const navigation: readonly NavigationItem[] = [
  { href: "#work", label: { en: "Work", es: "Proyectos" } },
  { href: "#stack", label: { en: "Skills", es: "Skills" } },
  { href: "#about", label: { en: "About", es: "Sobre mí" } },
  { href: "#contact", label: { en: "Contact", es: "Contacto" } },
];

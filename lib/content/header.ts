import type { Locale } from "@/lib/locale";

export interface HeaderCopy {
  readonly navLabel: string;
  readonly homeLabel: string;
  readonly openMenu: string;
  readonly closeMenu: string;
}

export const headerContent: Record<Locale, HeaderCopy> = {
  en: {
    navLabel: "Main navigation",
    homeLabel: "Home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  es: {
    navLabel: "Navegación principal",
    homeLabel: "Inicio",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
  },
};

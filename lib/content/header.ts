import type { Locale } from "@/lib/locale";

export interface HeaderCopy {
  readonly navLabel: string;
  readonly homeLabel: string;
  readonly openMenu: string;
  readonly closeMenu: string;
  readonly availability: string;
  readonly availabilityLabel: string;
}

export const headerContent: Record<Locale, HeaderCopy> = {
  en: {
    navLabel: "Main navigation",
    homeLabel: "Home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    availability: "OPEN TO WORK",
    availabilityLabel: "Open to work — go to contact",
  },
  es: {
    navLabel: "Navegación principal",
    homeLabel: "Inicio",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    availability: "DISPONIBLE PARA TRABAJO",
    availabilityLabel: "Disponible para trabajo — ir a contacto",
  },
};

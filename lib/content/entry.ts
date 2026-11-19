import type { Locale } from "@/lib/locale";

export interface EntryCopy {
  readonly dialogLabel: string;
  readonly skip: string;
  readonly switchLabel: string;
  readonly lampLabel: string;
  readonly hint: string;
  readonly lampOn: string;
  readonly revealed: string;
}

export const entryContent = {
  en: {
    dialogLabel: "Darkroom",
    skip: "Skip",
    switchLabel: "Red light switch",
    lampLabel: "IN USE",
    hint: "CLICK OR MOVE YOUR CURSOR TO DEVELOP",
    lampOn: "Red light on",
    revealed: "Developed",
  },
  es: {
    dialogLabel: "Cuarto oscuro",
    skip: "Saltar",
    switchLabel: "Interruptor de luz roja",
    lampLabel: "EN USO",
    hint: "HAZ CLIC O MUEVE EL CURSOR PARA REVELAR",
    lampOn: "Luz roja encendida",
    revealed: "Revelado",
  },
} as const satisfies Record<Locale, EntryCopy>;

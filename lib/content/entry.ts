import type { Locale } from "@/lib/locale";

export interface EntryCopy {
  readonly dialogLabel: string;
  readonly skip: string;
  readonly chainLabel: string;
  readonly lampLabel: string;
  readonly pullHint: string;
  readonly stirHint: string;
  readonly develop: string;
  readonly lampOn: string;
  readonly revealed: string;
}

export const entryContent = {
  en: {
    dialogLabel: "Darkroom",
    skip: "Skip",
    chainLabel: "Pull the chain to turn on the red light",
    lampLabel: "IN USE",
    pullHint: "PULL THE CHAIN",
    stirHint: "STIR THE LIQUID",
    develop: "Develop",
    lampOn: "Red light on",
    revealed: "Developed",
  },
  es: {
    dialogLabel: "Cuarto oscuro",
    skip: "Saltar",
    chainLabel: "Jalar la cadena para encender la luz roja",
    lampLabel: "EN USO",
    pullHint: "JALA LA CADENA",
    stirHint: "AGITA EL LÍQUIDO",
    develop: "Revelar",
    lampOn: "Luz encendida",
    revealed: "Revelado",
  },
} as const satisfies Record<Locale, EntryCopy>;

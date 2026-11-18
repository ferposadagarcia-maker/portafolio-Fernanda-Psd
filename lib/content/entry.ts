import type { Locale } from "@/lib/locale";

export interface EntryCopy {
  readonly reveal: string;
  readonly revelando: string;
  readonly revelado: string;
  readonly enter: string;
  readonly skip: string;
  readonly holdInstruction: string;
  readonly safelight: string;
  readonly portraitAlt: string;
}

export const entryContent = {
  en: {
    reveal: "Reveal",
    revelando: "Developing the print…",
    revelado: "Developed",
    enter: "Enter",
    skip: "Skip",
    holdInstruction: "Hold the tray to develop the photo",
    safelight: "Safelight",
    portraitAlt: "Black and white portrait of Fer",
  },
  es: {
    reveal: "Revelar",
    revelando: "Revelando la copia…",
    revelado: "Revelado",
    enter: "Entrar",
    skip: "Saltar",
    holdInstruction: "Mantén presionada la charola para revelar",
    safelight: "Luz de seguridad",
    portraitAlt: "Retrato en blanco y negro de Fer",
  },
} as const satisfies Record<Locale, EntryCopy>;

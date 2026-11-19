import type { Locale } from "@/lib/locale";

interface AboutCopy {
  index: string;
  title: string;
  quote: string;
  paragraphs: readonly string[];
  visual: {
    frameLabel: string;
    portraitAlt: string;
  };
}

export const aboutContent = {
  en: {
    index: "03 — About",
    title: "Logic, light and a little chaos.",
    quote:
      "The most interesting interfaces sit where technical precision and visual instinct meet.",
    paragraphs: [
      "I am a Full Stack Developer with a frontend focus. I care about building interfaces where the logic of the code and the visual sensibility work together: typography, rhythm, detail and clarity.",
      "Chaotic Nature takes its language from analogue photography — paper, light and emulsion. That material world informs the composition of this portfolio and the way I approach digital design.",
    ],
    visual: {
      frameLabel: "FRAME 02",
      portraitAlt: "Black and white portrait of Fer",
    },
  },
  es: {
    index: "03 — Sobre mí",
    title: "Lógica, luz y un poco de caos.",
    quote:
      "Las interfaces más interesantes viven donde la precisión técnica y el instinto visual se encuentran.",
    paragraphs: [
      "Soy desarrolladora Full Stack con enfoque en frontend. Me interesa construir interfaces donde la lógica del código y la sensibilidad visual trabajen juntas: tipografía, ritmo, detalle y claridad.",
      "Chaotic Nature toma su lenguaje de la fotografía analógica —papel, luz y emulsión—. Ese mundo material informa la composición de este portfolio y mi manera de aproximarme al diseño digital.",
    ],
    visual: {
      frameLabel: "FRAME 02",
      portraitAlt: "Retrato en blanco y negro de Fer",
    },
  },
} as const satisfies Record<Locale, AboutCopy>;

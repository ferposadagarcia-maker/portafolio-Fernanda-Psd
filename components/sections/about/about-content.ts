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
    index: "02 — About",
    title: "From the darkroom to the browser.",
    quote: "A good interface, like a good photo, shows in the details.",
    paragraphs: [
      "Hi, I'm Fer. Before I wrote code, I spent my days behind a camera. One day curiosity won, and I wanted to know what's behind a website, not just how it looks.",
      "Today I'm a full-stack developer with a frontend focus. I work with React, TypeScript and Next.js. I like taking interfaces from good design to good experience, with GSAP animations, accessible components and well-connected APIs. I still see everything like a photographer: if something is one pixel off, I'll notice.",
      "I'd love to join a team where I can keep learning, remote or hybrid. And if the work takes me around the world, even better.",
    ],
    visual: {
      frameLabel: "FRAME 02",
      portraitAlt: "Black and white portrait of Fer",
    },
  },
  es: {
    index: "02 — Sobre mí",
    title: "Del cuarto oscuro al navegador.",
    quote: "Una buena interfaz, como una buena foto, se nota en los detalles.",
    paragraphs: [
      "Hola, soy Fer. Antes de programar pasaba mis días detrás de una cámara. Un día la curiosidad me ganó y quise saber qué hay detrás de un sitio web, no solo cómo se ve.",
      "Hoy soy desarrolladora full stack con enfoque en frontend. Trabajo con React, TypeScript y Next.js. Me gusta llevar las interfaces de un buen diseño a una buena experiencia con animaciones en GSAP, componentes accesibles y APIs bien conectadas. Sigo mirando todo como fotógrafa: si algo está un pixel fuera de lugar, lo voy a notar.",
      "Me gustaría sumarme a un equipo donde siga aprendiendo, en remoto o híbrido. Si además el trabajo me lleva a conocer el mundo, mejor.",
    ],
    visual: {
      frameLabel: "FRAME 02",
      portraitAlt: "Retrato en blanco y negro de Fer",
    },
  },
} as const satisfies Record<Locale, AboutCopy>;

import type { Locale } from "@/lib/locale";

export interface SkillItem {
  readonly name: string;
  /** Dónde se usó: proyecto o este portafolio. */
  readonly detail: string;
  /** true si se usó para construir este portafolio. */
  readonly here?: boolean;
}

export interface SkillBand {
  /** Tiempo de exposición de la franja, como en una prueba real. */
  readonly exposure: string;
  readonly label: string;
  readonly items: readonly SkillItem[];
}

interface SkillsCopy {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly stripLabel: string;
  readonly hereLegend: string;
  readonly revealHint: string;
  readonly bands: readonly SkillBand[];
  readonly extras: readonly { readonly label: string; readonly value: string }[];
}

/**
 * Habilidades del CV de Fer (dic-2026) más las herramientas que usamos para
 * construir este portafolio. No agregar nada que no aparezca en alguno de los dos.
 */
export const skillsContent = {
  en: {
    index: "04 — Skills",
    title: "Exposure test.",
    description:
      "Every band is a different exposure time, just like a darkroom test strip. The ones marked with a red dot are what I used to build this portfolio.",
    stripLabel: "Test strip · f/8",
    hereLegend: "Used in this portfolio",
    revealHint: "Develop",
    bands: [
      {
        exposure: "2 s",
        label: "Frontend",
        items: [
          { name: "React", detail: "Athenea · Globalance · MateCode", here: true },
          { name: "TypeScript", detail: "Strict mode", here: true },
          { name: "Next.js", detail: "App Router", here: true },
          { name: "JavaScript", detail: "Twilight Chat" },
          { name: "HTML & CSS", detail: "Flexbox · Grid" },
          { name: "Tailwind CSS", detail: "Design tokens", here: true },
          { name: "Responsive", detail: "Mobile-first", here: true },
        ],
      },
      {
        exposure: "4 s",
        label: "Motion & UX",
        items: [
          { name: "GSAP", detail: "Timelines · ScrollTrigger · FLIP", here: true },
          { name: "Motion", detail: "React animation", here: true },
          { name: "Lenis", detail: "Smooth scroll", here: true },
          { name: "Accessibility", detail: "Reduced motion · focus", here: true },
          { name: "Recharts", detail: "Globalance" },
        ],
      },
      {
        exposure: "8 s",
        label: "Backend & APIs",
        items: [
          { name: "Node.js", detail: "Express" },
          { name: "REST APIs", detail: "Fetch · async/await" },
          { name: "Serverless Functions", detail: "Vercel" },
        ],
      },
      {
        exposure: "16 s",
        label: "Data & services",
        items: [
          { name: "PostgreSQL", detail: "Athenea" },
          { name: "Firebase Auth", detail: "Athenea · Globalance · MateCode" },
          { name: "AWS S3", detail: "Image storage" },
          { name: "AWS SES", detail: "Reminder emails" },
        ],
      },
      {
        exposure: "32 s",
        label: "Testing & workflow",
        items: [
          { name: "Vitest", detail: "Unit tests" },
          { name: "Git & GitHub", detail: "Branches · commits", here: true },
          { name: "ESLint & Prettier", detail: "Code quality", here: true },
          { name: "Vercel", detail: "Deploys", here: true },
        ],
      },
      {
        exposure: "64 s",
        label: "AI",
        items: [
          { name: "AI APIs", detail: "Gemini · Twilight Chat" },
          { name: "Prompting", detail: "System prompts per character" },
          { name: "AI-assisted development", detail: "Claude Code", here: true },
        ],
      },
    ],
    extras: [
      { label: "Learning", value: "NestJS" },
      { label: "Languages", value: "Spanish (native) · English (C1, EF SET)" },
    ],
  },
  es: {
    index: "04 — Habilidades",
    title: "Prueba de exposición.",
    description:
      "Cada franja es un tiempo de exposición distinto, como en una tira de prueba del cuarto oscuro. Las que tienen un punto rojo son las que usé para construir este portafolio.",
    stripLabel: "Tira de prueba · f/8",
    hereLegend: "Usado en este portafolio",
    revealHint: "Revelar",
    bands: [
      {
        exposure: "2 s",
        label: "Frontend",
        items: [
          { name: "React", detail: "Athenea · Globalance · MateCode", here: true },
          { name: "TypeScript", detail: "Modo estricto", here: true },
          { name: "Next.js", detail: "App Router", here: true },
          { name: "JavaScript", detail: "Twilight Chat" },
          { name: "HTML y CSS", detail: "Flexbox · Grid" },
          { name: "Tailwind CSS", detail: "Tokens de diseño", here: true },
          { name: "Responsive", detail: "Mobile-first", here: true },
        ],
      },
      {
        exposure: "4 s",
        label: "Animación y UX",
        items: [
          { name: "GSAP", detail: "Timelines · ScrollTrigger · FLIP", here: true },
          { name: "Motion", detail: "Animación en React", here: true },
          { name: "Lenis", detail: "Scroll suave", here: true },
          { name: "Accesibilidad", detail: "Movimiento reducido · foco", here: true },
          { name: "Recharts", detail: "Globalance" },
        ],
      },
      {
        exposure: "8 s",
        label: "Backend y APIs",
        items: [
          { name: "Node.js", detail: "Express" },
          { name: "APIs REST", detail: "Fetch · async/await" },
          { name: "Serverless Functions", detail: "Vercel" },
        ],
      },
      {
        exposure: "16 s",
        label: "Datos y servicios",
        items: [
          { name: "PostgreSQL", detail: "Athenea" },
          { name: "Firebase Auth", detail: "Athenea · Globalance · MateCode" },
          { name: "AWS S3", detail: "Almacenamiento de imágenes" },
          { name: "AWS SES", detail: "Correos de recordatorio" },
        ],
      },
      {
        exposure: "32 s",
        label: "Testing y flujo",
        items: [
          { name: "Vitest", detail: "Pruebas unitarias" },
          { name: "Git y GitHub", detail: "Ramas · commits", here: true },
          { name: "ESLint y Prettier", detail: "Calidad de código", here: true },
          { name: "Vercel", detail: "Despliegues", here: true },
        ],
      },
      {
        exposure: "64 s",
        label: "IA",
        items: [
          { name: "APIs de IA", detail: "Gemini · Twilight Chat" },
          { name: "Prompting", detail: "System prompts por personaje" },
          { name: "Desarrollo asistido por IA", detail: "Claude Code", here: true },
        ],
      },
    ],
    extras: [
      { label: "En aprendizaje", value: "NestJS" },
      { label: "Idiomas", value: "Español (nativo) · Inglés (C1, EF SET)" },
    ],
  },
} as const satisfies Record<Locale, SkillsCopy> as Record<Locale, SkillsCopy>;

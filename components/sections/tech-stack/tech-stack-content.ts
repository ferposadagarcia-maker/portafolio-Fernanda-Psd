import type { Locale } from "@/lib/locale";

interface TechItem {
  readonly name: string;
  readonly detail: string;
}

interface TechGroup {
  readonly label: string;
  readonly items: readonly TechItem[];
}

interface TechStackCopy {
  index: string;
  title: string;
  description: string;
  groups: readonly TechGroup[];
}

/**
 * Only technologies that are actually part of this project are listed. The
 * section describes the verified stack, not unconfirmed personal skills.
 */
export const techStackContent = {
  en: {
    index: "04 — Tech Stack",
    title: "Tools behind this build.",
    description:
      "The verified stack of this portfolio. A clean, readable view instead of decorative charts.",
    groups: [
      {
        label: "Framework",
        items: [
          { name: "Next.js", detail: "App Router" },
          { name: "React", detail: "UI" },
        ],
      },
      {
        label: "Language",
        items: [{ name: "TypeScript", detail: "Strict" }],
      },
      {
        label: "Styling",
        items: [{ name: "Tailwind CSS", detail: "Design tokens" }],
      },
      {
        label: "Motion",
        items: [{ name: "Motion", detail: "Reduced motion" }],
      },
      {
        label: "Quality",
        items: [
          { name: "ESLint", detail: "Linting" },
          { name: "Prettier", detail: "Formatting" },
        ],
      },
    ],
  },
  es: {
    index: "04 — Tech Stack",
    title: "Herramientas de esta construcción.",
    description:
      "El stack verificado de este portfolio. Una lectura limpia en lugar de gráficos decorativos.",
    groups: [
      {
        label: "Framework",
        items: [
          { name: "Next.js", detail: "App Router" },
          { name: "React", detail: "UI" },
        ],
      },
      {
        label: "Lenguaje",
        items: [{ name: "TypeScript", detail: "Strict" }],
      },
      {
        label: "Estilos",
        items: [{ name: "Tailwind CSS", detail: "Tokens de diseño" }],
      },
      {
        label: "Movimiento",
        items: [{ name: "Motion", detail: "Reduced motion" }],
      },
      {
        label: "Calidad",
        items: [
          { name: "ESLint", detail: "Linting" },
          { name: "Prettier", detail: "Formato" },
        ],
      },
    ],
  },
} as const satisfies Record<Locale, TechStackCopy>;

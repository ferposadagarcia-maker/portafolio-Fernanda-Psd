import type { Locale } from "@/lib/locale";

interface WorkCopy {
  index: string;
  title: string;
  description: string;
  card: {
    project: string;
    repository: string;
  };
  empty: {
    status: string;
    title: string;
    description: string;
  };
}

export const workContent = {
  en: {
    index: "02 — Work",
    title: "Selected work",
    description:
      "Project cards are ready for real case studies, images and links. Nothing is listed until the content is verified.",
    card: {
      project: "View project",
      repository: "Repository",
    },
    empty: {
      status: "In preparation",
      title: "The first projects will appear here.",
      description:
        "The card structure is already in place: image or mockup, name, short description, technologies, live link and repository when available.",
    },
  },
  es: {
    index: "02 — Proyectos",
    title: "Trabajo seleccionado",
    description:
      "Las tarjetas están listas para recibir casos reales, imágenes y enlaces. No se muestra ningún proyecto hasta verificar el contenido.",
    card: {
      project: "Ver proyecto",
      repository: "Repositorio",
    },
    empty: {
      status: "En preparación",
      title: "Los primeros proyectos aparecerán aquí.",
      description:
        "La estructura de tarjeta ya está lista: imagen o mockup, nombre, descripción breve, tecnologías, enlace al proyecto y repositorio cuando exista.",
    },
  },
} as const satisfies Record<Locale, WorkCopy>;

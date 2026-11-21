import type { Locale } from "@/lib/locale";

interface ProjectCaseCopy {
  skip: string;
  roleLabel: string;
  stackLabel: string;
  stackPending: string;
  highlightsLabel: string;
  close: string;
  capturePending: string;
  captureLabel: string;
  coverLabel: string;
  galleryLabel: string;
  repository: string;
  demo: string;
  previous: string;
  next: string;
  paginationLabel: string;
  back: string;
  undated: string;
  notFound: {
    title: string;
    description: string;
    back: string;
  };
}

export const projectCaseContent = {
  en: {
    skip: "Skip to case",
    roleLabel: "Role",
    stackLabel: "Stack",
    stackPending: "To be completed",
    highlightsLabel: "What I did",
    close: "Close",
    capturePending: "Capture pending",
    captureLabel: "View capture",
    coverLabel: "Cover",
    galleryLabel: "Project gallery",
    repository: "View repository",
    demo: "View demo",
    previous: "Previous project",
    next: "Next project",
    paginationLabel: "Project navigation",
    back: "Back to contact sheet",
    undated: "Year unknown",
    notFound: {
      title: "Frame not found",
      description: "This case is not on the contact sheet. It may have been rejected or the address may be wrong.",
      back: "Back to contact sheet",
    },
  },
  es: {
    skip: "Saltar al caso",
    roleLabel: "Rol",
    stackLabel: "Stack",
    stackPending: "Pendiente de completar",
    highlightsLabel: "Qué hice",
    close: "Cerrar",
    capturePending: "Captura pendiente",
    captureLabel: "Ver captura",
    coverLabel: "Portada",
    galleryLabel: "Galería del proyecto",
    repository: "Ver repositorio",
    demo: "Ver demo",
    previous: "Proyecto anterior",
    next: "Siguiente proyecto",
    paginationLabel: "Navegación de proyectos",
    back: "Volver a la hoja de contactos",
    undated: "Sin fecha",
    notFound: {
      title: "Fotograma no encontrado",
      description: "Este caso no está en la hoja de contactos. Puede haberse descartado o la dirección sea incorrecta.",
      back: "Volver a la hoja de contactos",
    },
  },
} as const satisfies Record<Locale, ProjectCaseCopy>;

import type { Locale } from "@/lib/locale";

export type LocalizedText = Readonly<Record<Locale, string>>;
export type LocalizedList = Readonly<Record<Locale, readonly string[]>>;

export interface ProjectLinks {
  readonly repo?: string;
  readonly demo?: string;
}

export interface Project {
  readonly slug: string;
  readonly title: string;
  readonly year: number | null;
  readonly role: LocalizedText;
  readonly stack: readonly string[];
  readonly summary: LocalizedText;
  readonly description: LocalizedText;
  readonly highlights: LocalizedList;
  readonly links: ProjectLinks;
  readonly cover: string | null;
  readonly gallery: readonly string[];
}

// TODO(Fer): revisar texto. Solo se usa la información aportada; faltan capturas, enlaces, año y stack completo.
export const projects: readonly Project[] = [
  {
    slug: "twilight-chat",
    title: "Twilight Chat",
    year: null,
    role: { es: "Proyecto full stack individual", en: "Individual full-stack project" },
    // TODO(Fer): completar el stack; la descripción no nombra tecnologías concretas.
    stack: [],
    summary: {
      es: "Proyecto full stack individual: una plataforma para conversar con personajes de la saga Twilight.",
      en: "Individual full-stack project: a platform for chatting with characters from the Twilight saga.",
    },
    description: {
      es: "Proyecto full stack desarrollado de forma individual. La plataforma permite conversar con personajes de la saga Twilight. Conecté una IA y la entrené para que respondiera como los personajes.",
      en: "Full-stack project developed individually. The platform lets you chat with characters from the Twilight saga. I connected an AI and trained it to respond as the characters do.",
    },
    highlights: {
      es: [
        "Desarrollo full stack individual.",
        "Plataforma de conversación con personajes de la saga Twilight.",
        "IA conectada y entrenada para responder como los personajes.",
      ],
      en: [
        "Individual full-stack development.",
        "Chat platform with characters from the Twilight saga.",
        "AI connected and trained to respond as the characters do.",
      ],
    },
    // TODO(Fer): añadir repositorio y demo si existen.
    links: {},
    // TODO(Fer): añadir captura de portada y galería reales.
    cover: null,
    gallery: [],
  },
  {
    slug: "athenea",
    title: "Athenea",
    year: null,
    role: { es: "E-commerce full stack individual", en: "Individual full-stack e-commerce" },
    // TODO(Fer): completar el stack; solo se listan tecnologías explícitas en la descripción.
    stack: ["AWS S3", "Firebase"],
    summary: {
      es: "E-commerce full stack individual con frontend para roles admin y customer, conectado a APIs, imágenes en AWS S3 y autenticación con Firebase.",
      en: "Individual full-stack e-commerce with a frontend for admin and customer roles, connected to APIs, images in AWS S3 and Firebase authentication.",
    },
    description: {
      es: "E-commerce full stack desarrollado de forma individual. El frontend contempla roles de administrador y cliente. Está conectado a APIs, guarda las imágenes en un bucket de AWS S3 y usa Firebase para la autenticación.",
      en: "Full-stack e-commerce developed individually. The frontend covers admin and customer roles. It is connected to APIs, stores images in an AWS S3 bucket and uses Firebase for authentication.",
    },
    highlights: {
      es: [
        "Desarrollo full stack individual del e-commerce.",
        "Frontend con roles admin y customer conectado a APIs.",
        "Imágenes guardadas en un bucket de AWS S3.",
        "Autenticación con Firebase.",
      ],
      en: [
        "Individual full-stack development of the e-commerce.",
        "Frontend with admin and customer roles connected to APIs.",
        "Images stored in an AWS S3 bucket.",
        "Authentication with Firebase.",
      ],
    },
    // TODO(Fer): añadir repositorio y demo si existen.
    links: {},
    // TODO(Fer): añadir captura de portada y galería reales.
    cover: null,
    gallery: [],
  },
  {
    slug: "globalance",
    title: "Globalance",
    year: null,
    role: { es: "Frontend (equipo de 4)", en: "Frontend (team of 4)" },
    // TODO(Fer): completar el stack; "endpoints" se registra como REST APIs, el resto queda pendiente.
    stack: ["REST APIs"],
    summary: {
      es: "Proyecto final del curso, en equipo de 4: billetera virtual con frontend de diseño, funcionalidades y conexión con el backend mediante endpoints.",
      en: "Final course project, built in a team of 4: a virtual wallet with frontend design, features and connection to the backend through endpoints.",
    },
    description: {
      es: "Proyecto final del curso realizado en equipo de 4. Se trataba de una billetera virtual. Mi rol fue el frontend: diseño, funcionalidades y conexión con el backend mediante endpoints.",
      en: "Final course project built in a team of 4. It was a virtual wallet. My role was the frontend: design, features and connection to the backend through endpoints.",
    },
    highlights: {
      es: [
        "Proyecto final del curso en equipo de 4.",
        "Billetera virtual con diseño y funcionalidades de frontend.",
        "Conexión con el backend mediante endpoints.",
      ],
      en: [
        "Final course project in a team of 4.",
        "Virtual wallet with frontend design and features.",
        "Connection to the backend through endpoints.",
      ],
    },
    // TODO(Fer): añadir repositorio y demo si existen.
    links: {},
    // TODO(Fer): añadir captura de portada y galería reales.
    cover: null,
    gallery: [],
  },
  {
    slug: "matecode",
    title: "MateCode",
    year: null,
    role: { es: "Proyecto full stack individual", en: "Individual full-stack project" },
    // TODO(Fer): completar el stack; la descripción no nombra tecnologías concretas.
    stack: [],
    summary: {
      es: "Organizador de tareas full stack con notificaciones, correos de recordatorio, estados de prioridad y autenticación.",
      en: "Full-stack task organizer with notifications, reminder emails, priority states and authentication.",
    },
    description: {
      es: "Organizador de tareas full stack. Incluye notificaciones y correos con recordatorios. También contempla estados de prioridad y autenticación.",
      en: "Full-stack task organizer. It includes notifications and reminder emails. It also covers priority states and authentication.",
    },
    highlights: {
      es: [
        "Organizador de tareas full stack.",
        "Notificaciones y correos con recordatorios.",
        "Estados de prioridad.",
        "Autenticación.",
      ],
      en: [
        "Full-stack task organizer.",
        "Notifications and reminder emails.",
        "Priority states.",
        "Authentication.",
      ],
    },
    // TODO(Fer): añadir repositorio y demo si existen.
    links: {},
    // TODO(Fer): añadir captura de portada y galería reales.
    cover: null,
    gallery: [],
  },
] as const satisfies readonly Project[];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

import type { Locale } from "@/lib/locale";

export type LocalizedText = Readonly<Record<Locale, string>>;
export type LocalizedList = Readonly<Record<Locale, readonly string[]>>;

export interface ProjectLinks {
  readonly repo?: string;
  readonly demo?: string;
}

export interface ProjectImageAvailability {
  readonly cover: boolean;
  readonly gallery: readonly boolean[];
}

export type ProjectsImageAvailability = Readonly<Record<string, ProjectImageAvailability>>;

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

/** Posición de cada proyecto en la hoja de contactos (numeración 01A…15A). */
export const PROJECT_FRAME_POSITIONS: Readonly<Record<string, number>> = {
  "twilight-chat": 2,
  athenea: 5,
  globalance: 8,
  matecode: 14,
};

export function getProjectFrameNumber(slug: string): string {
  const position = PROJECT_FRAME_POSITIONS[slug] ?? 1;
  return `${String(position).padStart(2, "0")}A`;
}

/** Convención de capturas: public/images/projects/<slug>/cover.webp, 01.webp y 02.webp. */
function projectImages(slug: string): Pick<Project, "cover" | "gallery"> {
  return {
    cover: `/images/projects/${slug}/cover.webp`,
    gallery: [1, 2].map((index) => `/images/projects/${slug}/0${index}.webp`),
  };
}

// TODO(Fer): revisar texto de los 4 proyectos.
// Las capturas se detectan en build; si falta un archivo se muestra el placeholder.
export const projects: readonly Project[] = [
  {
    slug: "twilight-chat",
    title: "Twilight Chat",
    year: null,
    role: { es: "Full Stack", en: "Full Stack" },
    stack: ["JavaScript", "HTML", "CSS", "Gemini AI", "Vercel Functions", "Testing (Vitest)"],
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
        "Construido solo con JavaScript, HTML y CSS, sin frameworks.",
      ],
      en: [
        "Individual full-stack development.",
        "Chat platform with characters from the Twilight saga.",
        "AI connected and trained to respond as the characters do.",
        "Built with JavaScript, HTML and CSS only, with no frameworks.",
      ],
    },
    links: {
      demo: "https://twilight-chat-ai.vercel.app/",
      repo: "https://github.com/ferposadagarcia-maker/Twilight-Chat-AI",
    },
    ...projectImages("twilight-chat"),
  },
  {
    slug: "athenea",
    title: "Athenea",
    year: null,
    role: { es: "Full Stack", en: "Full Stack" },
    stack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "React Router",
      "Firebase Auth",
      "AWS S3",
      "Vercel Functions",
      "Testing (Vitest)",
    ],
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
        "Imágenes almacenadas en AWS S3 y servidas con URLs firmadas.",
        "Autenticación con Firebase.",
      ],
      en: [
        "Individual full-stack development of the e-commerce.",
        "Frontend with admin and customer roles connected to APIs.",
        "Images stored in AWS S3 and served with signed URLs.",
        "Authentication with Firebase.",
      ],
    },
    links: {
      demo: "https://ecommerce-app-sage-sigma.vercel.app/",
      repo: "https://github.com/ferposadagarcia-maker/Eccomerce-App",
    },
    ...projectImages("athenea"),
  },
  {
    slug: "globalance",
    title: "Globalance",
    year: null,
    role: {
      es: "Frontend, diseño, UX y conexión con backend (proyecto en equipo)",
      en: "Frontend, design, UX and backend integration (team project)",
    },
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "React Router",
      "Firebase Auth",
      "Recharts",
      "Testing (Vitest)",
    ],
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
        "Autenticación con Firebase.",
      ],
      en: [
        "Final course project in a team of 4.",
        "Virtual wallet with frontend design and features.",
        "Connection to the backend through endpoints.",
        "Authentication with Firebase.",
      ],
    },
    links: {
      demo: "https://main-eta-jet.vercel.app/",
      repo: "https://github.com/Globallink-Studio/Frontend-Globalance",
    },
    ...projectImages("globalance"),
  },
  {
    slug: "matecode",
    title: "MateCode",
    year: null,
    role: { es: "Full Stack", en: "Full Stack" },
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "React Router",
      "Firebase Auth",
      "AWS SES",
      "Vercel Functions",
      "Testing (Vitest)",
    ],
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
        "Correos de recordatorio de tareas enviados con AWS SES.",
        "Estados de prioridad.",
        "Autenticación.",
      ],
      en: [
        "Full-stack task organizer.",
        "Task reminder emails sent with AWS SES.",
        "Priority states.",
        "Authentication.",
      ],
    },
    links: {
      demo: "https://mate-cod-to-do-app.vercel.app/login",
      repo: "https://github.com/ferposadagarcia-maker/MateCod-ToDo-App",
    },
    ...projectImages("matecode"),
  },
] as const satisfies readonly Project[];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

import { existsSync } from "node:fs";
import path from "node:path";
import {
  projects,
  type Project,
  type ProjectImageAvailability,
  type ProjectsImageAvailability,
} from "@/lib/content/projects";

/**
 * Server-only: resuelve en build qué capturas existen realmente en `public/`.
 * Así las rutas configuradas en `projects.ts` nunca producen imágenes rotas:
 * si falta un archivo, la UI muestra el placeholder del negativo.
 */
function publicFileExists(publicPath: string): boolean {
  return existsSync(path.join(process.cwd(), "public", publicPath.replace(/^\/+/, "")));
}

export function getProjectImageAvailability(project: Project): ProjectImageAvailability {
  return {
    cover: project.cover ? publicFileExists(project.cover) : false,
    gallery: project.gallery.map(publicFileExists),
  };
}

export function getProjectsImageAvailability(): ProjectsImageAvailability {
  return Object.fromEntries(
    projects.map((project) => [project.slug, getProjectImageAvailability(project)])
  );
}

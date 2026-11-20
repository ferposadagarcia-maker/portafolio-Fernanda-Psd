import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCase } from "@/components/sections/project-case/project-case";
import { ProjectCasePageShell } from "@/components/sections/project-case/project-case-page-shell";
import { getProject, projects } from "@/lib/content/projects";
import { siteConfig } from "@/lib/content/site";
import { getProjectImageAvailability } from "@/lib/project-images";

interface ProjectPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return { title: siteConfig.name };
  }

  return {
    title: `${project.title} — ${siteConfig.name}`,
    description: project.summary.es,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  const index = projects.indexOf(project);
  const previous = index > 0 ? projects[index - 1] : null;
  const next = index < projects.length - 1 ? projects[index + 1] : null;

  return (
    <ProjectCasePageShell>
      <ProjectCase
        project={project}
        availability={getProjectImageAvailability(project)}
        previous={previous ? { slug: previous.slug, title: previous.title } : null}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
    </ProjectCasePageShell>
  );
}

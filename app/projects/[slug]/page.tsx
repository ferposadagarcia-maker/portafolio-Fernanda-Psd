import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCase } from "@/components/sections/project-case/project-case";
import { ProjectCasePageShell } from "@/components/sections/project-case/project-case-page-shell";
import { metadataContent } from "@/lib/content/metadata";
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

  const title = `${project.title} — ${siteConfig.name}`;
  const description = project.summary.en;
  const path = `/projects/${project.slug}`;
  // Al definir openGraph aquí se pierde la imagen del layout: se vuelve a poner.
  const ogImage = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: metadataContent.ogImageAlt,
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      siteName: siteConfig.name,
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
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

import { ProjectNotFound } from "@/components/sections/project-case/project-not-found";
import { ProjectCasePageShell } from "@/components/sections/project-case/project-case-page-shell";

export default function ProjectSlugNotFound() {
  return (
    <ProjectCasePageShell>
      <ProjectNotFound />
    </ProjectCasePageShell>
  );
}

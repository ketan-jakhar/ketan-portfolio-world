import PageShell from "@/components/sections/PageShell";
import ProjectsSection from "@/components/sections/ProjectsSection";

export default function ProjectsPage() {
  return (
    <PageShell activeHref="/projects">
      <ProjectsSection />
    </PageShell>
  );
}

import PageShell from "@/components/sections/PageShell";
import AboutSection from "@/components/sections/AboutSection";

export default function AboutPage() {
  return (
    <PageShell activeHref="/about">
      <AboutSection />
    </PageShell>
  );
}

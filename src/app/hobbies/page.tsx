import PageShell from "@/components/sections/PageShell";
import HobbiesSection from "@/components/sections/HobbiesSection";

export default function HobbiesPage() {
  return (
    <PageShell activeHref="/hobbies">
      <HobbiesSection />
    </PageShell>
  );
}

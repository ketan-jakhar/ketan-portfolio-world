import PageShell from "@/components/sections/PageShell";
import ContactSection from "@/components/sections/ContactSection";

export default function ContactPage() {
  return (
    <PageShell activeHref="/contact">
      <ContactSection />
    </PageShell>
  );
}

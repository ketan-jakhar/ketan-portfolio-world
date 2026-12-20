import type { Metadata } from "next";
import Link from "next/link";
import ResumeDocument from "@/components/sections/ResumeDocument";
import ResumePrintButton from "@/components/sections/ResumePrintButton";

export const metadata: Metadata = { title: "Résumé · Ketan Jakhar" };

export default function ResumePage() {
  return (
    <main className="resume-page">
      <nav className="resume-actions" aria-label="Résumé actions">
        <Link href="/about">Back to About</Link>
        <ResumePrintButton />
      </nav>
      <ResumeDocument />
    </main>
  );
}

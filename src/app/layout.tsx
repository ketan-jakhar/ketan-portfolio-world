import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ketan Jakhar · Ketan City (Interactive AI Portfolio)",
  description:
    "Explore Ketan Jakhar's walkable pixel-art tech city — Fullstack AI Engineer from Chittorgarh. Includes Light/Day & Dark/Night modes, mobile joystick controls, GTA-style HUD, side projects, hobbies, and contact form.",
  keywords: [
    "Ketan Jakhar",
    "Chittorgarh",
    "Ketan City",
    "Fullstack AI Engineer",
    "Interactive Portfolio",
    "Pixel Art Portfolio",
    "Phaser",
    "Next.js",
    "RAG",
    "AI Agents",
    "LangGraph",
    "TypeScript",
  ],
  openGraph: {
    title: "Ketan Jakhar · Ketan City Portfolio",
    description:
      "Walk through Ketan's interactive pixel-art tech city or browse the instant GTA-style HUD & CV.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}

import Link from "next/link";
import GameCanvas from "@/components/GameCanvas";
import LoadingScreen from "@/components/LoadingScreen";
import TopLeftHUD from "@/components/hud/TopLeftHUD";
import TopRightHUD from "@/components/hud/TopRightHUD";
import ZoneBanner from "@/components/hud/ZoneBanner";
import InteractPrompt from "@/components/hud/InteractPrompt";
import InteractiveGuide from "@/components/hud/InteractiveGuide";
import MobileInteriorBar from "@/components/hud/MobileInteriorBar";
import ToastNotification from "@/components/hud/ToastNotification";
import VirtualJoystick from "@/components/controls/VirtualJoystick";
import TouchButtons from "@/components/controls/TouchButtons";
import ModalManager from "@/components/modals/ModalManager";
import SkillsFloorView from "@/components/sections/SkillsFloorView";
import { EXPERIENCE, PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

export default function HomePage() {
  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden select-none">
      {/* Screen-reader / SEO semantic summary & crawlable route links */}
      <div className="sr-only">
        <h1>{PROFILE.name} — {PROFILE.title}</h1>
        <p>{PROFILE.summary}</p>
        <p>Location: {PROFILE.hometown}. Availability: {PROFILE.availabilityDetail}</p>
        <nav aria-label="Portfolio sections">
          <ul>
            <li><Link href="/about">About Ketan Jakhar — Services, Experience &amp; Skills</Link></li>
            <li><Link href="/projects">Selected Projects</Link></li>
            <li><Link href="/hobbies">Hobbies &amp; Fun Facts</Link></li>
            <li><Link href="/contact">Contact for Consulting &amp; Freelance</Link></li>
          </ul>
        </nav>
        <section>
          <h2>What I can help with</h2>
          <ul>
            {PROFILE.services.map((s) => (
              <li key={s.title}>{s.title} — {s.desc}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Selected achievements</h2>
          <ul>
            {PROFILE.achievements.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Experience</h2>
          <ul>
            {(["sephora", "dashclicks", "resourceplan", "zeltalabs", "demons"] as const).map((k) => (
              <li key={k}>
                {EXPERIENCE[k].role} at {EXPERIENCE[k].company} ({EXPERIENCE[k].period}) — {EXPERIENCE[k].summary}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Skills</h2>
          <p>{SKILL_CATEGORIES.flatMap((c) => c.items).join(", ")}</p>
        </section>
        <p>Email: {PROFILE.email} | Phone: {PROFILE.phone} | GitHub: {PROFILE.github} | LinkedIn: {PROFILE.linkedin}</p>
      </div>

      {/* Live Phaser Portfolio World */}
      <GameCanvas />

      {/* Initial Retro Loading Splash */}
      <LoadingScreen />

      {/* GTA-Style Persistent HUD */}
      <TopLeftHUD />
      <TopRightHUD />
      <ZoneBanner />
      <InteractPrompt />
      <MobileInteriorBar />
      <InteractiveGuide />
      <ToastNotification />

      {/* Mobile Virtual Joystick + Action Buttons */}
      <VirtualJoystick />
      <TouchButtons />

      {/* Interactive Modals, Mini-Demos, Classic CV & Pages */}
      <ModalManager />

      {/* Dedicated full-floor Skills view (Skills Building Floor 2) */}
      <SkillsFloorView />
    </main>
  );
}

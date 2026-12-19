import GameCanvas from "@/components/GameCanvas";
import LoadingScreen from "@/components/LoadingScreen";
import TopLeftHUD from "@/components/hud/TopLeftHUD";
import TopRightHUD from "@/components/hud/TopRightHUD";
import ZoneBanner from "@/components/hud/ZoneBanner";
import InteractPrompt from "@/components/hud/InteractPrompt";
import ToastNotification from "@/components/hud/ToastNotification";
import VirtualJoystick from "@/components/controls/VirtualJoystick";
import TouchButtons from "@/components/controls/TouchButtons";
import ModalManager from "@/components/modals/ModalManager";
import { PROFILE } from "@/data/portfolio";

export default function HomePage() {
  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden select-none">
      {/* Screen-reader / SEO semantic summary */}
      <div className="sr-only">
        <h1>{PROFILE.name} — {PROFILE.title}</h1>
        <p>{PROFILE.tagline}</p>
        <p>{PROFILE.cityStory}</p>
        <p>Email: {PROFILE.email} | Phone: {PROFILE.phone} | GitHub: {PROFILE.github}</p>
      </div>

      {/* Live Ketan City Phaser World */}
      <GameCanvas />

      {/* Initial Retro Loading Splash */}
      <LoadingScreen />

      {/* GTA-Style Persistent HUD */}
      <TopLeftHUD />
      <TopRightHUD />
      <ZoneBanner />
      <InteractPrompt />
      <ToastNotification />

      {/* Mobile Virtual Joystick + Action Buttons */}
      <VirtualJoystick />
      <TouchButtons />

      {/* Interactive Modals, Mini-Demos, Classic CV & Pages */}
      <ModalManager />
    </main>
  );
}

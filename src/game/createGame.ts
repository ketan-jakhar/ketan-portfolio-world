import * as Phaser from "phaser";
import { WorldScene } from "@/game/scenes/WorldScene";
import { InteriorScene } from "@/game/scenes/InteriorScene";

export function createPortfolioGame(parent: HTMLElement): Phaser.Game {
  const isTouchOrNarrow =
    typeof window !== "undefined" &&
    (window.innerWidth < 768 || navigator.maxTouchPoints > 1);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    backgroundColor: "#1d5b73",
    // Smooth 32-bit HD-detailed rendering (crisp gradients, bevels, shadows & reflections)
    pixelArt: false,
    roundPixels: true,
    antialias: true,
    render: {
      pixelArt: false,
      antialias: true,
      roundPixels: true,
      powerPreference: isTouchOrNarrow ? "low-power" : "default",
      mipmapFilter: "LINEAR",
    },
    fps: {
      target: 60,
      smoothStep: true,
      limit: isTouchOrNarrow ? 60 : 60,
    },
    physics: {
      default: "arcade",
      arcade: {
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [WorldScene, InteriorScene],
    input: {
      activePointers: 3, // multi-touch joystick + buttons simultaneously
    },
  };

  return new Phaser.Game(config);
}

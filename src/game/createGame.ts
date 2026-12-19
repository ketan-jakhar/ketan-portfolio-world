import * as Phaser from "phaser";
import { WorldScene } from "@/game/scenes/WorldScene";
import { InteriorScene } from "@/game/scenes/InteriorScene";

export function createPortfolioGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    backgroundColor: "#256d85",
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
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
      activePointers: 3, // enables multi-touch joystick + A/B buttons simultaneously!
    },
  };

  return new Phaser.Game(config);
}

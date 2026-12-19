import * as Phaser from "phaser";
import { WorldScene } from "@/game/scenes/WorldScene";
import { InteriorScene } from "@/game/scenes/InteriorScene";
import { PortfolioRenderer, type RenderScene } from "@/game/3d/PortfolioRenderer";
import { markSpatialGame } from "@/game/3d/renderMode";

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

  const game = new Phaser.Game(config);
  let view: PortfolioRenderer;
  try { view = new PortfolioRenderer(parent); }
  catch (error) { console.warn("3D rendering unavailable", error); return game; }
  markSpatialGame(game);
  const update = () => {
    const name = game.scene.isActive("InteriorScene") ? "InteriorScene" : "WorldScene";
    if (!game.scene.isActive(name)) return;
    const scene = game.scene.getScene(name) as unknown as RenderScene & Phaser.Scene;
    scene.sys.setVisible(false);
    if (game.canvas) { game.canvas.style.opacity = "0"; game.canvas.style.pointerEvents = "none"; }
    view.render(scene.getRenderActors(), performance.now());
  };
  game.events.on(Phaser.Core.Events.POST_STEP, update);
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    game.events.off(Phaser.Core.Events.POST_STEP, update); view.dispose();
  });
  return game;
}

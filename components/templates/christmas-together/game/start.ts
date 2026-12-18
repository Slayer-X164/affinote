import * as Phaser from "phaser";
import { Village } from "./Village";
import type { Bridge } from "./bridge";

export function start(host: HTMLElement, bridge: Bridge) {
  const width = () => (host.clientWidth > host.clientHeight ? 320 : 208);
  const height = () =>
    Math.max(
      110,
      Math.round((width() * host.clientHeight) / Math.max(1, host.clientWidth)),
    );
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: host,
    width: width(),
    height: height(),
    pixelArt: true,
    roundPixels: true,
    backgroundColor: "#181a35",
    audio: { noAudio: true },
    input: { keyboard: true, touch: false, mouse: false },
    scale: { mode: Phaser.Scale.NONE },
    physics: { default: "arcade", arcade: { debug: false } },
    scene: [new Village(bridge)],
    banner: false,
  });
  function visibility() {
    if (document.hidden) game.pause();
    else game.resume();
  }
  document.addEventListener("visibilitychange", visibility);
  const observer = new ResizeObserver(() => {
    if (
      game.isBooted &&
      host.clientWidth &&
      (game.scale.height !== height() || game.scale.width !== width())
    )
      game.scale.resize(width(), height());
  });
  observer.observe(host);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    game.destroy(true);
  };
}

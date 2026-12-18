import * as Phaser from "phaser";
import type { Region } from "./bridge";

export const tile = 16;
export const boardX = (index: number) => -12 - index * 8;
export const giftPoint = (index: number) => ({
  x: (index % 2 ? 1 : -1) * (index % 4 < 2 ? 3.2 : 5.8),
  y: index < 4 ? -14 : -11,
});
export function location(x: number, y: number): Region {
  if (y < -26) return "Christmas Night";
  if (y < -9) return "Wish Tree";
  if (x < -7) return "Memory Lane";
  if (x > 7) return "Frozen Pond";
  return "Lantern Lane";
}

// Tile coordinates are relative to the crossroads. The memory road grows west.
function material(x: number, y: number) {
  const X = Math.abs(x);
  if (y < -34) return "sky";
  if (y < -27 && y >= -29) return X < 3 ? "stairs" : "wall";
  if (
    (x >= 9 && x < 11 && y >= -10) ||
    (y >= 2 && x >= 11 && x < 23 && (x - 17) ** 2 + 0.6 * (y - 6) ** 2 < 40)
  )
    return "ice";
  if (y < -29) return "snow";
  const plaza = y >= -22 && y < -10 && X < 6;
  const lane =
    Math.abs(x + 0.5 - (y < -22 ? 0 : Math.sin(y * 0.57) * 0.89)) < 1.9;
  const branch = Math.abs(y + 0.5 - 0.65 * Math.sin(x * 0.44)) < 1.7;
  return lane || plaza || branch ? "road" : "snow";
}
export function createGround(scene: Phaser.Scene, count: number) {
  const left = boardX(count - 1) - 16,
    top = -60;
  const data = Array.from({ length: 84 }, (_, row) =>
    Array.from({ length: 40 - left }, (_, col) => {
      const x = left + col,
        y = top + row;
      const kind = material(x, y);
      if (kind === "snow") return Phaser.Math.Between(0, 15) % 8;
      if (kind === "sky") return 72;
      if (kind === "wall") return 73;
      if (kind === "stairs") return 74;
      const edge = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ].reduce(
        (mask, [dx, dy], i) =>
          material(x + dx, y + dy) === kind ? mask : mask | (1 << i),
        0,
      );
      return (kind === "road" ? 8 : 40) + edge + 16 * Phaser.Math.Between(0, 1);
    }),
  );
  const map = scene.make.tilemap({ data, tileWidth: tile, tileHeight: tile });
  const sheet = map.addTilesetImage("terrain", "terrain", tile, tile, 0, 0, 0)!;
  const layer = map
    .createLayer(0, sheet, left * tile, top * tile)!
    .setDepth(-2500);
  layer.setCollisionBetween(40, 73);
  // Leave a four-tile corridor across the water for the bridge.
  for (let y = -2; y < 2; y++)
    for (let x = 9; x < 11; x++)
      layer.getTileAt(x - left, y - top)?.resetCollision();
  return layer;
}

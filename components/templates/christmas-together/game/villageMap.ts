import * as Phaser from "phaser";
import { colors, type Config } from "../schema";
import { boardX, giftPoint, tile as t } from "./terrain";
import type { Target } from "./bridge";

export type Landmark = Target & {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
};
export function dressVillage(
  s: Phaser.Scene,
  c: Config,
  reduced: boolean,
  opened: number[],
) {
  const objects: Landmark[] = [];
  const solids = s.physics.add.staticGroup();
  const image = (x: number, y: number, key: string) =>
    s.add
      .image(Math.round(x * t), Math.round(y * t), "village", key)
      .setOrigin(0.5, 1)
      .setDepth(Math.round(y * t));
  function block(x: number, y: number, width: number, height: number) {
    const zone = s.add.zone(x * t, y * t, width, height);
    solids.add(zone);
  }
  function shadow(x: number, y: number, width: number) {
    image(x, y + 0.24, "shadow")
      .setDisplaySize(width, Math.max(6, width * 0.22))
      .setAlpha(0.4)
      .setDepth(-2100);
  }
  function pine(x: number, y: number, n = 0) {
    const tree = image(x, y, "pine" + n);
    shadow(x, y, tree.width + 2);
    block(x, y - 0.45, tree.width * 0.8, 16);
  }
  function lamp(x: number, y: number, flip = false) {
    const side = flip ? -1 : 1;
    image(x + 0.36 * side, y + 0.1, "light").setDepth(-1700);
    const light = s.add
      .sprite(x * t, y * t, "village", "lamp0")
      .setOrigin(0.5, 1)
      .setDepth(y * t)
      .setFlipX(flip);
    if (!reduced)
      light.play({ key: "light", startFrame: Phaser.Math.Between(0, 2) });
    block(x - 0.44 * side, y - 0.4, 8, 15);
  }
  function house(x: number, y: number, n = 0) {
    shadow(x, y, 74);
    image(x, y, "house" + n);
    block(x, y - 1.2, 74, 39);
    if (!reduced) {
      const smoke = image(x + (n === 1 ? 0.9 : -1.4), y - 4, "smoke").setAlpha(
        0.55,
      );
      s.tweens.add({
        targets: smoke,
        y: "-=19",
        x: "+=6",
        alpha: 0,
        duration: 2600,
        delay: Phaser.Math.Between(0, 1800),
        repeat: -1,
      });
    }
  }
  function fence(x: number, y: number, count: number, collision = true) {
    for (let i = 0; i < count; i++) image(x + i, y, "fence");
    if (collision) block(x + (count - 1) / 2, y - 0.25, count * t, 8);
  }
  function float(x: number, y: number, key: string) {
    const icon = image(x, y, key).setDepth(800);
    if (!reduced)
      s.tweens.add({
        targets: icon,
        y: "-=3",
        duration: 970,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
      });
    return icon;
  }
  function mark(
    kind: Target["kind"],
    sprite: Phaser.GameObjects.Image,
    index = 0,
  ) {
    objects.push({ kind, index, x: sprite.x, y: sprite.y, sprite });
  }
  const end = boardX(c.memories.length - 1);
  block((end - 12) / 2, -6.8, (-end - 4) * t, 16);
  block(16, -7.7, 14 * t, 16);
  s.physics.world.setBounds(
    (end - 4) * t,
    -34 * t,
    (end * -1 + 26) * t,
    40 * t,
  );
  // Timberline closes the two lanes on either side of the plaza.
  for (const side of [-1, 1]) {
    block(10 * side, -20, 32, 27 * t);
    for (let i = 0; i < 9; i++) pine((9 + (i % 2)) * side, -30 + i * 3, i % 4);
    for (let i = 0; i < 4; i++) pine((12 + i * 2) * side, -8 + (i % 2), i % 3);
  }
  for (let i = 0; i < 9; i++) pine(-8 + i * 2, 6.7 + (i % 2), i % 4);
  house(-5.3, -1.9);
  house(5.5, -5.2, 1);
  pine(-4.8, -6.6);
  pine(-7, -5.5, 2);
  pine(5.2, 4.1);
  pine(-5.6, 3.6, 3);
  fence(4, -3.45, 4);
  fence(-8.1, 4.7, 4);
  lamp(-2.75, -4.7);
  lamp(3.45, 1.8, true);
  lamp(-3, 4.25);
  block(2.6, -2.72, 12, 12);
  mark("sign", image(2.6, -2.4, "sign"));
  lamp(2.1, -8.6, true);
  pine(-5, -9.4, 1);
  pine(5.3, -8.4, 2);
  fence(-7, -7.7, 4);
  // Photo boards
  c.memories.forEach((_, i) => {
    const x = boardX(i);
    const board = image(x, -1.45, "board");
    mark("memory", board, i);
    block(x, -1.95, 64, 18);
    shadow(x, -1.45, 68);
    lamp(x + 2.9, -1.7, true);
    pine(x - 3, -3.5, i % 3);
    pine(x - 2.5, 4.75, 3);
    pine(x + 0.3, 6.5);
    fence(x - 2, -5.5, 5);
    fence(x - 1, 4, 4);
    house(x + 0.5, -6.4, i % 3);
    lamp(x + 2.6, 3.75);
  });
  pine(end - 4, -1);
  pine(end - 4, 3, 1);
  for (let i = 0; i < 5; i++) {
    pine(end - 6, i * 3 - 6, i % 4);
    pine(25, i * 3 - 6, i % 4);
  }
  for (let x = end - 5; x < 10; x += 2.5)
    pine(x, 9 + Math.sin(x), Math.floor(Math.abs(x)) % 4);
  // Pond and bridge
  for (let i = 8; i <= 11; i++)
    for (let j = -2; j < 2; j++) image(i + 0.5, j + 1, "plank").setDepth(-1900);
  fence(8.5, -1.8, 4);
  fence(8.5, 2.25, 4);
  block(16, -1.95, 47, 16);
  mark("bench", image(16, -1.45, "bench"));
  float(16, -2.95, "goldHeart");
  lamp(13.4, -1.55);
  lamp(19, -1.55, true);
  house(13.8, -4.8);
  pine(18.2, -4.6, 1);
  pine(19.8, -3.5, 3);
  pine(21.7, -1.3);
  pine(22.2, 2.2, 2);
  fence(15, -3.9, 3);
  for (let i = 0; i < 11; i++) {
    const glint = image(11.3 + i, 3.5 + ((i * 7) % 5), "glint").setDepth(-1800);
    if (!reduced)
      s.tweens.add({
        targets: glint,
        alpha: 0.15,
        x: "+=3",
        duration: 1450 + i * 111,
        yoyo: true,
        repeat: -1,
      });
  }
  // Wish plaza
  const tree = image(0, -17, "tree");
  shadow(0, -17, 72);
  block(0, -18.5, 62, 52);
  mark("wish", tree);
  float(0, -22.3, "star");
  for (let i = 0; i < 13; i++) {
    const star = image(
      Math.sin(i * 5) * (1.74 - i * 0.098),
      -17.9 - i * 0.31,
      "spark",
    );
    star.setDepth(tree.depth + 0.1);
    if (!reduced)
      s.tweens.add({
        targets: star,
        alpha: 0,
        duration: 550 + 37 * i,
        delay: i * 313,
        repeat: -1,
        yoyo: true,
      });
  }
  c.gifts.forEach((g, i) => {
    const { x, y } = giftPoint(i);
    const box = image(
      x,
      y,
      opened.includes(i) ? "opened" : "gift" + colors.indexOf(g.wrap),
    );
    shadow(x, y, 20);
    block(x, y - 0.36, 14, 11);
    mark("gift", box, i);
  });
  for (const side of [-1, 1]) {
    house(8.5 * side, -12.5, side === 1 ? 2 : 0);
    lamp(6.7 * side, -15, side === 1);
    lamp(3.8 * side, -23, side === 1);
    pine(7.4 * side, -18, 1);
    pine(7.6 * side, -20.1, 0);
    fence(side === 1 ? 4.5 : -7.5, -22.5, 4);
    house(7 * side, -24, 1);
    lamp(3.5 * side, -26.5, side === 1);
    pine(6 * side, -29.6);
    pine(8 * side, -31, 1);
  }
  // The cliff runs the width of the map, with a single staircase through it.
  fence(-10.5, -33, 22);
  block(0, -34, 22 * t, 16);
  for (let i = 0; i < 100; i++) {
    const star = image(
      Phaser.Math.FloatBetween(-17, 17),
      Phaser.Math.FloatBetween(-51, -34),
      "spark",
    )
      .setDepth(-1500)
      .setScale(i % 7 ? 0.23 : 0.6);
    if (!reduced)
      s.tweens.add({
        targets: star,
        alpha: 0.25,
        yoyo: true,
        duration: 800 + 12 * i,
        repeat: -1,
      });
  }
  return { objects, solids };
}

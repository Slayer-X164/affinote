import * as Phaser from "phaser";
import type { Config } from "../schema";

const coats = {
  teal: 0x357381,
  rose: 0xc95d78,
  blue: 0x5078c5,
  plum: 0x935896,
  red: 0xbd394c,
  gold: 0xdd8c37,
};
const skin = {
  peach: [0xffd292, 0xdf916e],
  honey: [0xe39b62, 0xbb693e],
  cocoa: [0x995441, 0x753738],
};
function actor(scene: Phaser.Scene, person: Config["first"], right: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 120;
  canvas.height = 128;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const row = ["waves", "buns", "crop"].indexOf(person.hair);
  ctx.drawImage(
    scene.textures.get("couple").getSourceImage() as HTMLImageElement,
    0,
    row * 128,
    120,
    128,
    0,
    0,
    120,
    128,
  );
  const image = ctx.getImageData(0, 0, 120, 128);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const rgb = d[i] * 65536 + d[i + 1] * 256 + d[i + 2];
    const coat = d[i] === 0 && d[i + 1] === d[i + 2];
    const value = coat
      ? coats[person.coat]
      : rgb === 0xffd292
        ? skin[person.tone][0]
        : rgb === 0xdf916e
          ? skin[person.tone][1]
          : null;
    if (value === null) continue;
    const shade = coat ? (d[i + 1] - 187) * 0.62 : 0;
    d[i] = (value >> 16) + shade;
    d[i + 1] = ((value >> 8) & 255) + shade;
    d[i + 2] = (value & 255) + shade;
  }
  ctx.putImageData(image, 0, 0);
  const key = right ? "second" : "first";
  const sheet = scene.textures.addCanvas(key, canvas)!;
  for (let n = 0; n < 24; n++)
    sheet.add(n, 0, (n % 6) * 20, Math.floor(n / 6) * 32, 20, 32);
  const sprite = scene.add.sprite(right ? 9 : -9, 4, key, 0).setOrigin(0.5, 1);
  for (let dir = 0; dir < 4; dir++) {
    const frames = (list: number[]) =>
      list.map((n) => ({ key, frame: dir * 6 + n }));
    sprite.anims.create({
      key: "walk" + dir,
      frames: frames([2, 0, 3, 0]),
      frameRate: 9,
      repeat: -1,
    });
    sprite.anims.create({
      key: "idle" + dir,
      frames: frames([
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
      ]),
      frameRate: 6,
      repeat: -1,
    });
  }
  // The joined hands stay low in the celebration pose.
  if (right) {
    ctx.save();
    ctx.translate(120, 32);
    ctx.scale(-1, 1);
    const temp = document.createElement("canvas");
    temp.width = 20;
    temp.height = 32;
    temp.getContext("2d")!.drawImage(canvas, 100, 32, 20, 32, 0, 0, 20, 32);
    ctx.clearRect(0, 0, 20, 32);
    ctx.drawImage(temp, 0, 0);
    ctx.restore();
    sheet.refresh();
  }
  return sprite;
}
export class Couple {
  readonly body: Phaser.Physics.Arcade.Body;
  readonly feet: Phaser.GameObjects.Zone;
  private pair: Phaser.GameObjects.Container;
  private people: Phaser.GameObjects.Sprite[];
  private facing = 0;
  constructor(scene: Phaser.Scene, config: Config) {
    this.feet = scene.add.zone(0, 0, 36, 10);
    scene.physics.add.existing(this.feet);
    this.body = this.feet.body as Phaser.Physics.Arcade.Body;
    this.body.setCollideWorldBounds(true);
    this.people = [
      actor(scene, config.first, false),
      actor(scene, config.second, true),
    ];
    this.pair = scene.add.container(0, 0, [
      scene.add
        .image(0, 3, "village", "shadow")
        .setAlpha(0.52)
        .setDisplaySize(40, 8),
      ...this.people,
    ]);
  }
  sync() {
    const { x, y } = this.feet;
    this.pair.setPosition(Math.round(x), Math.round(y)).setDepth(y + 5);
  }
  animate(x = 0, y = 0, face?: number) {
    if (face !== undefined) this.facing = face;
    else if (x || y)
      this.facing =
        Math.abs(y) >= Math.abs(x) ? (y < 0 ? 1 : 0) : x < 0 ? 2 : 3;
    for (const p of this.people)
      p.play((x || y ? "walk" : "idle") + this.facing, true);
  }
  pose(frame: number) {
    for (const p of this.people) p.stop().setFrame(frame);
  }
}

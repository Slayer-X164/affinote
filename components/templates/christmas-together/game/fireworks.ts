import type Phaser from "phaser";
import type { Bridge } from "./bridge";
import { horizon } from "./terrain";

const palettes = [
  ["#ff739f", "#ffa8ca", "#fff2c0"],
  ["#ff9149", "#ffce58", "#fff7ce"],
  ["#45caff", "#79ffe1", "#ecffff"],
  ["#a381ff", "#ff9ae9", "#fff4ff"],
];
const flight = 430;
const lifetime = 1700;

type Shell = {
  x: number;
  height: number;
  radius: number;
  color: string[];
  heart: boolean;
  burstAt: number;
  exploded: boolean;
};

// The same small pixel canvas holds every trail and spark, behind the railing.
export class Fireworks {
  private texture: Phaser.Textures.CanvasTexture;
  private image: Phaser.GameObjects.Image;
  private shells: Shell[] = [];
  private nextLaunch = 0;
  private index = 0;

  constructor(scene: Phaser.Scene) {
    this.texture = scene.textures.createCanvas("fireworks", 320, 320)!;
    this.image = scene.add
      .image(0, horizon, this.texture.key)
      .setOrigin(0.5, 1)
      .setDepth(-1200);
  }

  stop() {
    this.shells.length = 0;
    this.nextLaunch = this.index = 0;
    this.image.setVisible(false);
  }

  update(
    time: number,
    camera: Phaser.Cameras.Scene2D.Camera,
    reduced: boolean,
    sound?: Bridge["sound"],
  ) {
    const center = Math.round(camera.midPoint.x);
    const sky = Math.min(this.texture.height, horizon - camera.scrollY);
    // Reserve space for the greeting and names above the fireworks.
    const room = Math.max(26, sky - camera.width * 0.18);
    if (time >= this.nextLaunch) {
      const i = this.index++ % 6;
      const lane = [0, -1, 1, 0, 1, -1][i];
      const radius = Math.min(lane ? 31 : 38, room * 0.32, camera.width * 0.17);
      this.shells.push({
        x: center + lane * camera.width * 0.286,
        height: room * (lane ? 0.46 + Math.random() * 0.09 : 0.64),
        radius,
        color: palettes[i % palettes.length],
        heart: i === 0,
        burstAt: time + (reduced ? 0 : flight),
        exploded: false,
      });
      if (!reduced) sound?.("launch");
      this.nextLaunch = time + (reduced ? 2300 : lane === 0 ? 820 : 630);
    }

    this.image.setPosition(center, horizon).setVisible(true);
    const ctx = this.texture.context;
    ctx.clearRect(0, 0, this.texture.width, this.texture.height);
    this.shells = this.shells.filter((shell) => {
      const age = time - shell.burstAt;
      if (age >= lifetime) return false;
      if (age >= 0 && !shell.exploded) {
        shell.exploded = true;
        sound?.("firework");
      }
      ctx.save();
      ctx.translate(
        this.texture.width / 2 + shell.x - center,
        this.texture.height,
      );
      drawShell(ctx, shell, age, reduced);
      ctx.restore();
      return true;
    });
    this.texture.refresh();
  }
}

function drawShell(
  ctx: CanvasRenderingContext2D,
  { height, radius, color, heart }: Shell,
  age: number,
  reduced: boolean,
) {
  const [outer, inner, white] = color;
  ctx.globalCompositeOperation = "lighter";
  function dot(x: number, y: number, tint: string, alpha: number, size = 1) {
    ctx.fillStyle = tint;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
  }

  if (age < 0) {
    for (let i = 0; i < 13; i++) {
      const u = Math.max(0, 1 + (age - i * 13) / flight);
      const y = -height * u * (1.75 - 0.75 * u);
      dot(
        Math.sin(u * 8) * 1.5,
        y,
        i < 3 ? white : inner,
        1 - i / 13,
        i ? 1 : 2,
      );
    }
    return;
  }

  ctx.translate(0, -Math.round(height));
  const t = age / lifetime;
  const spread = reduced ? 1 : 1 - (1 - t) ** 5;
  const fade = Math.min(1, (1 - t) * 2.6, reduced ? t * 4 : 1);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.35);
  glow.addColorStop(0, inner);
  glow.addColorStop(1, outer + "00");
  ctx.globalAlpha = fade * (reduced ? 0.16 : 0.4 - spread * 0.28);
  ctx.fillStyle = glow;
  ctx.fillRect(-radius * 1.4, -radius * 1.4, radius * 2.8, radius * 2.8);

  // An outer ring (or heart) and a smaller, staggered ring of gold-white tips.
  const count = heart ? 48 : 24;
  for (let i = 0; i < count + 12; i++) {
    const core = i >= count;
    const angle = core ? ((i + 0.25) * Math.PI) / 6 : (i * Math.PI * 2) / count;
    const sin = Math.sin(angle),
      cos = Math.cos(angle);
    let x = sin,
      y = -cos;
    if (heart && !core) {
      x = sin ** 3;
      y =
        -(
          13 * cos -
          5 * Math.cos(2 * angle) -
          2 * Math.cos(3 * angle) -
          Math.cos(4 * angle) +
          2
        ) / 17;
    }
    const length = radius * (core ? 0.46 : heart || i % 2 ? 1 : 0.82);
    const sparkle = reduced ? 1 : 0.84 + 0.16 * Math.cos(i * 7 + t * 28);
    const drop = reduced ? 0 : radius * t * t * (0.4 + (i % 5) * 0.07);
    const dx = x * length * spread;
    const dy = y * length * spread;
    const tint = core ? inner : outer;
    const alpha = fade * sparkle;
    // Leave a short, tapering tail behind each hot tip.
    for (let j = 1; j <= 6; j++) {
      const scale = 1 - j * (heart ? 0.042 : 0.072);
      dot(
        dx * scale,
        dy * scale + drop,
        tint,
        alpha * (1 - j / 7),
        j <= 2 ? 2 : 1,
      );
    }
    dot(dx, dy + drop, inner, alpha, core || radius < 16 ? 1 : 2);
    dot(dx, dy + drop, white, alpha);
    if (i % 4 === 0 && sparkle > 0.9) {
      for (const offset of [-2, -1, 1, 2]) {
        dot(dx + offset, dy + drop, inner, alpha);
        dot(dx, dy + drop + offset, inner, alpha);
      }
    }
  }
}

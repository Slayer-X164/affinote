import * as Phaser from "phaser";
import type { Bridge, Region, Target } from "./bridge";
import { Couple } from "./Couple";
import { createGround, location, tile as t } from "./terrain";
import { dressVillage, type Landmark } from "./villageMap";

export class Village extends Phaser.Scene {
  private couple!: Couple;
  private landmarks: Landmark[] = [];
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private area?: Region;
  private near: Target | null = null;
  private sequence: "sit" | "walk" | "fireworks" | "open" | null = null;
  private sky = false;
  private offset = 0;
  private nextFire = 0;
  private burstIndex = 0;
  private nextStep = 0;
  private previews = new Set<number>();
  private disposed = false;
  constructor(private bridge: Bridge) {
    super("Village");
  }
  preload() {
    this.load.setPath("/christmas-together/");
    this.load.on("progress", (v: number) => {
      if (!this.disposed) this.bridge.load(v * 0.95);
    });
    this.load.on("loaderror", () => {
      this.disposed = true;
      this.bridge.error();
    });
    this.load.image("terrain", "terrain.png");
    this.load.image("couple", "couple.png");
    this.load.atlas("village", "village.png", "village.json");
  }
  create() {
    if (this.disposed) return;
    const b = this.bridge;
    this.anims.create({
      key: "light",
      frames: [0, 1, 0, 2].map((n) => ({ key: "village", frame: "lamp" + n })),
      frameRate: 4,
      repeat: -1,
    });
    const ground = createGround(this, b.config.memories.length);
    const { objects, solids } = dressVillage(
      this,
      b.config,
      b.reduced,
      b.progress.gifts,
    );
    this.landmarks = objects;
    for (const item of objects)
      if (item.kind === "memory" && b.progress.memories.includes(item.index))
        this.discovered(item);
    this.couple = new Couple(this, b.config);
    this.physics.add.collider(this.couple.feet, ground);
    this.physics.add.collider(this.couple.feet, solids);
    this.cameras.main.roundPixels = true;
    const keyboard = this.input.keyboard!;
    this.keys = keyboard.addKeys(
      "UP,DOWN,LEFT,RIGHT,W,A,S,D",
      false,
    ) as typeof this.keys;
    b.interact = () => this.interact();
    b.resume = () => {
      if (this.sequence === "sit") {
        this.couple.body.reset(16 * t, -0.65 * t);
        this.sequence = null;
      }
      b.blocked = false;
      keyboard.resetKeys();
    };
    if (b.config.snow) {
      this.add
        .particles(0, 0, "village", {
          frame: "flake",
          x: { min: -10, max: 340 },
          y: -6,
          speedX: { min: -9, max: 4 },
          speedY: { min: 12, max: 25 },
          frequency: b.reduced ? 900 : 200,
          lifespan: 23000,
          scale: { min: 0.45, max: 1 },
          alpha: { min: 0.44, max: 0.95 },
          advance: 14500,
        })
        .setScrollFactor(0)
        .setDepth(1100);
    }
    this.events.on("postupdate", this.renderPair, this);
    this.events.once("shutdown", () => {
      this.disposed = true;
      this.events.off("postupdate", this.renderPair, this);
    });
    this.renderPair();
    b.load(1);
    if (!b.progress.visited.length) b.show("welcome");
  }
  private renderPair() {
    this.couple.sync();
    const cam = this.cameras.main,
      { x, y } = this.couple.feet;
    cam.centerOn(Math.round(x), Math.round(y - this.offset * cam.height - 12));
  }
  private discovered(board: Landmark) {
    this.add
      .image(board.x + 23, board.y - 41, "village", "heart")
      .setDepth(board.y + 0.2);
  }
  private preview(board: Landmark) {
    const source = this.bridge.config.memories[board.index].photo;
    if (!source || this.previews.has(board.index)) return;
    this.previews.add(board.index);
    const thumb = this.textures.createCanvas("photo" + board.index, 42, 27)!;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (this.disposed) return;
      const scale = Math.max(42 / image.width, 27 / image.height);
      const w = image.width * scale,
        h = image.height * scale;
      thumb.context.imageSmoothingEnabled = true;
      thumb.context.drawImage(image, (42 - w) / 2, (27 - h) / 2, w, h);
      thumb.refresh();
      this.add
        .image(board.x, board.y - 42, thumb.key)
        .setOrigin(0.5, 0)
        .setDepth(board.y + 0.1);
    };
    image.onerror = () => {
      if (!this.disposed)
        this.add
          .image(board.x, board.y - 28, "village", "heart")
          .setDepth(board.y + 0.1);
    };
    image.src = source.startsWith("https:")
      ? source + (source.includes("?") ? "&" : "?") + "tr=w-126,h-81"
      : source;
    this.events.once("shutdown", () => {
      image.onload = image.onerror = null;
    });
  }
  private prompt(target: Target | null) {
    if (this.near?.kind === target?.kind && this.near?.index === target?.index)
      return;
    this.near = target;
    this.bridge.prompt(target);
  }
  private interact() {
    const b = this.bridge,
      point = this.near;
    if (!point || this.sequence || b.blocked) return;
    this.couple.body.stop();
    const { kind, index } = point;
    const item = this.landmarks.find(
      (o) => o.kind === kind && o.index === index,
    );
    if (kind === "memory" && item && !b.progress.memories.includes(index))
      this.discovered(item);
    if (kind === "bench" && item) {
      b.blocked = true;
      this.sequence = "walk";
      this.couple.animate(0, -1);
      const dest = { x: item.x, y: item.y - 4 };
      this.tweens.add({
        targets: this.couple.feet,
        ...dest,
        duration: b.reduced ? 0 : 590,
        onComplete: () => {
          this.couple.body.reset(dest.x, dest.y);
          this.couple.pose(4);
          this.sequence = "sit";
          for (let i = 0; i < 3; i++)
            this.rise(dest.x - 12 + i * 12, dest.y - 27, "heart", i * 210);
          this.time.delayedCall(b.reduced ? 0 : 520, () => b.show("bench"));
        },
      });
      return;
    }
    if (kind === "gift" && item && !b.progress.gifts.includes(index)) {
      b.blocked = true;
      this.sequence = "open";
      item.sprite.setFrame("opened");
      if (!b.reduced)
        this.tweens.add({
          targets: item.sprite,
          y: "-=5",
          duration: 160,
          yoyo: true,
        });
      for (let i = 0; i < 7; i++)
        this.rise(
          item.x + Phaser.Math.Between(-10, 10),
          item.y - 12,
          i % 3 ? "spark" : "heart",
          i * 60,
        );
      this.time.delayedCall(b.reduced ? 0 : 610, () => {
        this.sequence = null;
        b.show(kind, index);
      });
      return;
    }
    b.show(kind, index);
  }
  private rise(x: number, y: number, frame: string, delay: number) {
    const icon = this.add.image(x, y, "village", frame).setDepth(950);
    this.tweens.add({
      targets: icon,
      y: "-=20",
      alpha: 0,
      delay,
      duration: 1150,
      onComplete: () => icon.destroy(),
    });
  }
  private startFinale() {
    this.sky = true;
    this.bridge.blocked = true;
    this.sequence = "fireworks";
    this.couple.body.stop();
    this.burstIndex = 0;
    this.couple.animate(0, 0, 1);
    this.prompt(null);
    const duration = this.bridge.reduced ? 0 : 1100;
    // Stage the couple at the railing, clear of the stairs and pines.
    this.tweens.add({
      targets: this.couple.feet,
      x: 0,
      y: -32 * t,
      duration,
      onComplete: () => this.couple.body.reset(0, -32 * t),
    });
    this.tweens.add({
      targets: this,
      offset: 0.14,
      ease: "Sine.inOut",
      duration,
    });
    this.time.delayedCall(duration, () => {
      this.bridge.finale(true);
      this.couple.pose(11);
      this.time.delayedCall(this.bridge.reduced ? 100 : 1550, () => {
        this.sequence = null;
        this.bridge.blocked = false;
        this.couple.animate(0, 0, 1);
      });
    });
  }
  private burst(time: number) {
    if (time < this.nextFire) return;
    const small = this.bridge.reduced;
    this.nextFire = time + (small ? 2200 : 650);
    const { x } = this.couple.feet;
    const lane = this.burstIndex++ % 3;
    const fx = x + [-62, 0, 62][lane];
    const available =
      this.scale.height * 0.64 - (-this.couple.feet.y - 30 * t) - 54;
    const fy =
      -34 * t -
      Math.max(18, Math.round(available * (lane === 1 ? 0.55 : 0.34)));
    const color = ["yellow", "pink", "purple"][lane];
    this.bridge.sound("firework");
    const radius = Math.max(14, Math.min(27, available * 0.2));
    for (let i = 0; i < 25; i++) {
      const angle = (Math.floor(i / 3) * Math.PI) / 4;
      const dist = i === 24 ? 0 : radius * (1 - (i % 3) * 0.32);
      const dot = this.add.image(fx, fy, "village", color).setDepth(780);
      this.tweens.add({
        targets: dot,
        x: fx + Math.cos(angle) * dist,
        y: fy + Math.sin(angle) * dist,
        duration: small ? 30 : 580,
        ease: "Cubic.out",
        onComplete: () =>
          this.tweens.add({
            targets: dot,
            alpha: 0,
            y: "+=5",
            delay: 260,
            duration: 730,
            onComplete: () => dot.destroy(),
          }),
      });
    }
  }
  update(time: number) {
    if (!this.couple) return;
    const b = this.bridge,
      { body, feet } = this.couple;
    const x = feet.x / t,
      y = feet.y / t;
    const locked =
      b.config.locked &&
      (b.progress.gifts.length < b.config.gifts.length ||
        b.progress.memories.length < b.config.memories.length);
    const region = location(x, locked ? Math.max(-26, y) : y);
    if (this.area !== region) {
      this.area = region;
      b.visit(region);
    }
    if (this.sky && this.offset >= 0.135) this.burst(time);
    if (this.sequence || b.blocked) {
      body.stop();
      if (!this.sequence) this.couple.animate();
      return;
    }
    if (locked && y < -26) body.reset(feet.x, -26 * t);
    if (!this.sky && y < -30 && !locked) {
      this.startFinale();
      return;
    }
    if (this.sky && y > -29) {
      this.sky = false;
      b.finale(false);
      this.tweens.add({
        targets: this,
        offset: 0,
        duration: b.reduced ? 0 : 400,
      });
    }
    let target: Target | null = this.sky
      ? { kind: "letter", index: 0 }
      : locked && y < -24 && Math.abs(x) < 4
        ? { kind: "locked", index: 0 }
        : null;
    let best = Infinity;
    for (const item of this.landmarks) {
      const dx = feet.x - item.x,
        dy = feet.y - item.y;
      if (item.kind === "memory" && Math.abs(dx) < 210) this.preview(item);
      const distance = Math.hypot(dx, dy);
      if (item.kind === "bench" && (dy < 0 || Math.abs(dx) > 34)) continue;
      if (item.kind === "memory" && dy < 0) continue;
      if (
        distance < best &&
        distance < (item.kind === "gift" ? 36 : item.kind === "sign" ? 38 : 50)
      ) {
        best = distance;
        target = item;
      }
    }
    this.prompt(target);
    const k = this.keys;
    const horizontal =
      b.direction.x ||
      Number(k.RIGHT.isDown || k.D.isDown) -
        Number(k.LEFT.isDown || k.A.isDown);
    let vertical =
      b.direction.y ||
      Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    if (locked && y <= -26 && vertical < 0) vertical = 0;
    body.setVelocity(horizontal, vertical);
    body.velocity.normalize().scale(65);
    this.couple.animate(
      horizontal,
      vertical,
      !horizontal && !vertical && this.sky ? 1 : undefined,
    );
    if ((horizontal || vertical) && time > this.nextStep) {
      this.nextStep = time + 300;
      b.sound("step");
    }
  }
}

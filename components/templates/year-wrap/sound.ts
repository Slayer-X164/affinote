// Short, locally synthesized effects. Times are seconds on the slide clock,
// so holding, seeking to another slide and replay never leave timers behind.
type Effect =
  | "paper"
  | "pop"
  | "sweep"
  | "sparkle"
  | "tick"
  | "bubble"
  | "shutter"
  | "count"
  | "firework"
  | "celebrate";
type Cue = readonly [number, Effect];

const cues: readonly Cue[][] = [
  [],
  [
    [0.59, "tick"],
    [0.88, "tick"],
    [1.13, "tick"],
    [1.34, "tick"],
    [1.52, "tick"],
    [1.67, "tick"],
    [1.8, "tick"],
    [1.92, "tick"],
    [2.13, "sparkle"],
    [2.69, "paper"],
  ],
  [
    [0.5, "pop"],
    [1.28, "bubble"],
    [2.12, "sparkle"],
  ],
  [
    [0.24, "tick"],
    [0.52, "tick"],
    [0.8, "tick"],
    [1.1, "pop"],
    [2.61, "bubble"],
  ],
  [
    [0.75, "paper"],
    [1.4, "shutter"],
    [2.17, "pop"],
  ],
  [
    [0.06, "count"],
    [0.8, "count"],
    [1.58, "count"],
    [2.34, "celebrate"],
    [2.82, "firework"],
    [3.31, "firework"],
    [4.62, "paper"],
    [6.08, "pop"],
    [7.83, "sparkle"],
  ],
  [
    [0.3, "paper"],
    [1.35, "sparkle"],
    [2.1, "pop"],
  ],
];

// The effects share a short noise buffer, shaped differently for paper,
// mechanical clicks and distant fireworks. Gain ramps avoid abrupt edges.
function synthesizer(context: AudioContext) {
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  let bus = context.createGain();
  bus.connect(context.destination);

  function clear() {
    const old = bus;
    old.gain.setTargetAtTime(0, context.currentTime, 0.006);
    bus = context.createGain();
    bus.connect(context.destination);
  }

  function play(effect: Effect) {
    const now = context.currentTime;
    function voice(
      from: number,
      to: number,
      level: number,
      duration: number,
      delay = 0,
      attack = 0.005,
      air = false,
    ) {
      const start = now + delay;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(level, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      gain.connect(bus);
      let source: AudioScheduledSourceNode;
      let pitch: OscillatorNode | BiquadFilterNode;
      if (air) {
        const rustle = context.createBufferSource();
        rustle.buffer = noise;
        const filter = context.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 0.85;
        rustle.connect(filter);
        source = rustle;
        pitch = filter;
      } else {
        pitch = context.createOscillator();
        source = pitch;
      }
      pitch.frequency.setValueAtTime(from, start);
      pitch.frequency.exponentialRampToValueAtTime(to, start + duration);
      pitch.connect(gain);
      source.start(start);
      source.stop(start + duration);
    }

    function sparkle() {
      for (const [i, hz] of [1046, 1568, 2093].entries()) {
        voice(hz, hz * 0.998, 0.067 - i * 0.012, 0.56, i * 0.075);
        voice(hz * 2.01, hz * 2, 0.014, 0.21, i * 0.075);
      }
    }

    switch (effect) {
      case "paper":
        voice(880, 4100, 0.14, 0.22, 0, 0.04, true);
        voice(2100, 650, 0.12, 0.19, 0.09, 0.045, true);
        break;
      case "sweep":
        voice(410, 2300, 0.115, 0.48, 0, 0.17, true);
        break;
      case "tick":
        voice(930, 530, 0.041, 0.06);
        break;
      case "bubble":
        voice(410, 1040, 0.11, 0.14);
        voice(660, 1170, 0.072, 0.16, 0.093);
        break;
      case "pop":
        voice(320, 970, 0.14, 0.155);
        voice(260, 110, 0.065, 0.1);
        break;
      case "sparkle":
        sparkle();
        break;
      case "shutter":
        for (const delay of [0, 0.092]) {
          voice(3400, 830, 0.27, 0.087, delay, 0.002, true);
          voice(470, 130, 0.122, 0.074, delay);
        }
        break;
      case "count":
        voice(192, 73, 0.19, 0.32);
        voice(684, 650, 0.082, 0.23);
        break;
      case "celebrate":
        sparkle();
        voice(520, 530, 0.08, 0.92);
        voice(786, 783, 0.066, 0.87);
        break;
      case "firework":
        voice(175, 61, 0.16, 0.47);
        voice(520, 120, 0.19, 0.57, 0, 0.025, true);
        for (let i = 0; i < 7; i++)
          voice(2900, 1600, 0.052, 0.079, 0.09 + i * i * 0.011, 0.002, true);
        break;
    }
  }
  return { context, play, clear };
}

export class StorySound {
  private audio?: ReturnType<typeof synthesizer>;
  private muted = false;
  private started = false;
  private track?: Promise<AudioBuffer>;
  private music?: AudioBufferSourceNode;

  private startMusic() {
    const ctx = this.audio?.context;
    if (!ctx || !this.started || this.muted || this.music) return;
    this.track ??= fetch("/year-wrap/snowbells.mp3")
      .then((response) => response.arrayBuffer())
      .then((bytes) => ctx.decodeAudioData(bytes));
    void this.track
      .then((buffer) => {
        if (
          this.audio?.context !== ctx ||
          this.music ||
          this.muted ||
          !this.started
        )
          return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const volume = ctx.createGain();
        volume.gain.setValueAtTime(0, ctx.currentTime);
        volume.gain.linearRampToValueAtTime(0.29, ctx.currentTime + 0.6);
        source.connect(volume).connect(ctx.destination);
        source.start();
        this.music = source;
      })
      .catch(() => {
        this.track = undefined;
      });
  }

  // Only called by a user gesture. Some in-app browsers block Web Audio.
  unlock() {
    if (this.muted || typeof AudioContext === "undefined") return;
    try {
      this.audio ??= synthesizer(new AudioContext());
      this.pause(false);
    } catch {
      // The story must still work without an audio device.
    }
  }

  pause(paused: boolean) {
    const ctx = this.audio?.context;
    if (!ctx || ctx.state === "closed") return;
    if (paused || document.hidden || this.muted)
      void ctx.suspend().catch(() => {});
    else void ctx.resume().catch(() => {});
  }

  mute(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.audio?.clear();
      this.pause(true);
    } else {
      this.unlock();
      this.startMusic();
      this.audio?.play("bubble");
    }
  }

  transition(from: number, to: number, still: boolean) {
    this.started = to !== 0;
    if (!this.started) {
      this.music?.stop();
      this.music = undefined;
    } else if (from === 0) this.startMusic();
    if (!this.audio || this.muted) return;
    this.audio.clear();
    this.audio.play(
      still
        ? "pop"
        : from === 0
          ? "paper"
          : to === 0
            ? "sparkle"
            : to === 5
              ? "shutter"
              : "sweep",
    );
    if (from === 0 && !still) this.audio.play("pop");
  }

  advance(index: number, previous: number, current: number) {
    if (!this.audio || this.muted) return;
    for (const [at, effect] of cues[index]) {
      if (at > current) break;
      if (previous < at) this.audio.play(effect);
    }
  }

  close() {
    void this.audio?.context.close().catch(() => {});
    this.audio = undefined;
    this.music = undefined;
    this.track = undefined;
  }
}

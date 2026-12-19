import type { SoundEffect } from "./bridge";

// Original music-box loop. A gesture creates the audio context.
export function soundtrack() {
  let context: AudioContext | undefined;
  let noise: AudioBuffer | undefined;
  let musicOutput: GainNode | undefined;
  let timer: number | undefined;
  let note = 0;
  const melody = [
    76, 79, 83, 86, 83, 79, 76, 0, 74, 78, 81, 83, 81, 78, 74, 0, 72, 76, 79,
    83, 86, 83, 79, 76, 71, 74, 78, 81, 79, 0, 74, 0,
  ];
  function play(
    pitch: number,
    volume: number,
    length: number,
    output?: AudioNode,
  ) {
    const ctx = context;
    if (!ctx || !pitch || ctx.state !== "running") return;
    const wave = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    wave.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    wave.connect(gain).connect(output ?? ctx.destination);
    wave.start(t);
    wave.stop(t + length);
  }
  // Shape a shared noise buffer into a rising hiss, a low boom and small crackles.
  function firework(launch: boolean) {
    const ctx = context;
    if (!ctx || ctx.state !== "running") return;
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
    }
    const now = ctx.currentTime;
    const pitch = 0.8 + Math.random() * 0.45;
    const buffer = noise;
    const sweep = (
      delay: number,
      duration: number,
      from: number,
      to: number,
      volume: number,
    ) => {
      const start = now + delay;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = launch ? "bandpass" : "lowpass";
      filter.Q.value = launch ? 5 : 1;
      filter.frequency.setValueAtTime(from * pitch, start);
      filter.frequency.exponentialRampToValueAtTime(
        to * pitch,
        start + duration,
      );
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(
        volume,
        start + (launch ? 0.24 : 0.003),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start(start, Math.random() * (1 - duration), duration);
    };
    if (launch) {
      sweep(0, 0.43, 460, 2200, 0.075);
      return;
    }
    sweep(0, 0.78, 480, 80, 0.38);
    sweep(0, 0.14, 4500, 600, 0.095);
    for (let i = 0; i < 8; i++) {
      const delay = 0.09 + i * 0.055 + Math.random() * 0.05;
      sweep(
        delay,
        0.03 + Math.random() * 0.05,
        6800,
        1400,
        0.045 * (1 - delay),
      );
    }
  }
  return {
    start(musicEnabled: boolean) {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state !== "running") void context.resume().catch(() => {});
      if (!musicEnabled) {
        if (!musicOutput) return;
        window.clearInterval(timer);
        timer = undefined;
        musicOutput.disconnect();
        musicOutput = undefined;
        return;
      }
      if (musicOutput) return;
      const output = context.createGain();
      output.connect(context.destination);
      musicOutput = output;
      timer = window.setInterval(() => {
        if (note % 4 === 0)
          play([52, 55, 50, 54, 48, 52, 47, 50][note / 4], 0.045, 1.8, output);
        play(melody[note], 0.036, 1.25, output);
        note = (note + 1) % melody.length;
      }, 385);
    },
    pause() {
      if (context?.state === "running") void context.suspend();
    },
    effect(kind: SoundEffect) {
      if (kind === "step") play(43, 0.023, 0.09);
      else if (kind === "open") {
        play(79, 0.06, 0.65);
        play(86, 0.03, 0.95);
      } else firework(kind === "launch");
    },
    dispose() {
      window.clearInterval(timer);
      void context?.close();
    },
  };
}

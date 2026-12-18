// Original music-box loop. A gesture creates the audio context.
export function soundtrack() {
  let context: AudioContext | undefined;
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
    effect(kind: "step" | "open" | "firework") {
      if (kind === "step") play(43, 0.023, 0.09);
      else if (kind === "open") {
        play(79, 0.06, 0.65);
        play(86, 0.03, 0.95);
      } else play(91, 0.016, 0.7);
    },
    dispose() {
      window.clearInterval(timer);
      void context?.close();
    },
  };
}

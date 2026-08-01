/**
 * Retro game-show sound effects, synthesised live with the Web Audio API.
 *
 * Everything is generated from oscillators and noise buffers so the app ships
 * with zero audio assets — nothing to download, nothing to 404 on Vercel.
 */

export type SoundName =
  | "cardOpen"
  | "buzzer"
  | "dailyDouble"
  | "correct"
  | "wrong"
  | "timeUp"
  | "tick"
  | "victory"
  | "select";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from any user gesture so the audio context is unlocked before gameplay. */
export function primeAudio() {
  getCtx();
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  if (on) primeAudio();
}

type ToneOpts = {
  freq: number;
  /** Seconds from "now" to start. */
  at?: number;
  dur?: number;
  type?: OscillatorType;
  gain?: number;
  /** Glide to this frequency across the note. */
  to?: number;
  attack?: number;
};

function tone(c: AudioContext, out: AudioNode, o: ToneOpts) {
  const {
    freq,
    at = 0,
    dur = 0.2,
    type = "sine",
    gain = 0.3,
    to,
    attack = 0.008,
  } = o;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(c: AudioContext, out: AudioNode, dur: number, gain = 0.15, at = 0) {
  const t0 = c.currentTime + at;
  const frames = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(out);
  src.start(t0);
  src.stop(t0 + dur);
}

const NOTE = {
  C4: 261.63,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
  E6: 1318.51,
  G6: 1567.98,
};

export function playSound(name: SoundName) {
  if (!enabled) return;
  const c = getCtx();
  if (!c || !master) return;
  const out = master;

  switch (name) {
    case "select":
      tone(c, out, { freq: 660, dur: 0.07, type: "triangle", gain: 0.14 });
      break;

    case "cardOpen":
      // Whoosh up into a bright confirming ping.
      tone(c, out, { freq: 220, to: 900, dur: 0.28, type: "sawtooth", gain: 0.12 });
      noise(c, out, 0.22, 0.06);
      tone(c, out, { freq: NOTE.E6, at: 0.2, dur: 0.18, type: "sine", gain: 0.16 });
      break;

    case "buzzer":
      // Punchy arcade lock-in.
      tone(c, out, { freq: 180, to: 90, dur: 0.18, type: "square", gain: 0.2 });
      tone(c, out, { freq: 540, dur: 0.16, type: "square", gain: 0.14 });
      tone(c, out, { freq: NOTE.A5, at: 0.1, dur: 0.22, type: "triangle", gain: 0.18 });
      break;

    case "dailyDouble": {
      // Rising brass fanfare + shimmer.
      const seq = [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6];
      seq.forEach((f, i) => {
        tone(c, out, {
          freq: f,
          at: i * 0.085,
          dur: 0.3,
          type: "sawtooth",
          gain: 0.13,
        });
      });
      tone(c, out, { freq: NOTE.C6, at: 0.62, dur: 0.9, type: "triangle", gain: 0.2 });
      tone(c, out, { freq: NOTE.G5, at: 0.62, dur: 0.9, type: "sine", gain: 0.14 });
      noise(c, out, 0.5, 0.05, 0.6);
      break;
    }

    case "correct":
      tone(c, out, { freq: NOTE.C5, dur: 0.14, type: "sine", gain: 0.24 });
      tone(c, out, { freq: NOTE.E5, at: 0.1, dur: 0.16, type: "sine", gain: 0.24 });
      tone(c, out, { freq: NOTE.G5, at: 0.2, dur: 0.35, type: "sine", gain: 0.26 });
      tone(c, out, { freq: NOTE.C6, at: 0.28, dur: 0.5, type: "triangle", gain: 0.18 });
      break;

    case "wrong":
      tone(c, out, { freq: 200, to: 80, dur: 0.5, type: "sawtooth", gain: 0.22 });
      tone(c, out, { freq: 148, to: 70, dur: 0.5, type: "square", gain: 0.12 });
      break;

    case "timeUp":
      tone(c, out, { freq: 320, dur: 0.16, type: "square", gain: 0.18 });
      tone(c, out, { freq: 240, at: 0.18, dur: 0.16, type: "square", gain: 0.18 });
      tone(c, out, { freq: 160, at: 0.36, dur: 0.4, type: "sawtooth", gain: 0.2 });
      break;

    case "tick":
      tone(c, out, { freq: 1100, dur: 0.04, type: "square", gain: 0.07 });
      break;

    case "victory": {
      // Cheerful little fanfare.
      const melody: Array<[number, number, number]> = [
        [NOTE.C5, 0.0, 0.16],
        [NOTE.C5, 0.18, 0.12],
        [NOTE.C5, 0.32, 0.12],
        [NOTE.C5, 0.46, 0.3],
        [NOTE.A4, 0.78, 0.3],
        [NOTE.D5, 1.08, 0.3],
        [NOTE.C5, 1.38, 0.2],
        [NOTE.E5, 1.6, 1.1],
      ];
      melody.forEach(([f, at, dur]) => {
        tone(c, out, { freq: f, at, dur, type: "square", gain: 0.13 });
        tone(c, out, { freq: f * 2, at, dur, type: "triangle", gain: 0.09 });
      });
      [0.2, 0.5, 0.9, 1.4, 1.9].forEach((at) => noise(c, out, 0.35, 0.05, at));
      break;
    }
  }
}

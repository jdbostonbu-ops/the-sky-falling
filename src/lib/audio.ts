// audio.ts
// ============================================================
// SOUND — all four effects are synthesized live with the Web
// Audio API. No audio files needed.
//
// This is a CLOSURE-BASED FACTORY, not a class. `createAudio()`
// returns an object of handlers. The AudioContext and the muted
// flag live in the closure — private, no `this`, no `class`.
// ============================================================

import type { SoundName } from "./types";

export interface AudioController {
  play: (name: SoundName) => void;
  setMuted: (value: boolean) => void;
  // Browsers block audio until a user gesture; call this on the
  // first click/pointer event to "unlock" the AudioContext.
  unlock: () => void;
}

export const createAudio = (): AudioController => {
  // `let` (never `var`) — these live privately inside the closure.
  let ctx: AudioContext | null = null;
  let muted = false;

  const ensureCtx = (): AudioContext => {
    if (ctx === null) {
      ctx = new AudioContext();
    }
    return ctx;
  };

  // A small helper: play one tone with a pitch bend from f1 -> f2.
  const tone = (
    type: OscillatorType,
    f1: number,
    f2: number,
    duration: number,
    volume: number,
  ): void => {
    if (muted) {
      return;
    }
    const audio = ensureCtx();
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + duration * 0.6);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  };

  const play = (name: SoundName): void => {
    if (name === "warning") {
      // an upward two-blip "alert"
      tone("square", 520, 560, 0.12, 0.18);
      window.setTimeout(() => tone("square", 640, 700, 0.14, 0.18), 130);
    } else if (name === "ouch") {
      // a two-part downward bend — reads as a cartoon "ow-ow"
      tone("triangle", 440, 150, 0.22, 0.28);
      window.setTimeout(() => tone("triangle", 300, 90, 0.2, 0.22), 90);
    } else if (name === "safe") {
      // a gentle upward chime
      tone("sine", 330, 660, 0.3, 0.26);
    } else if (name === "caught") {
      // a bright, happy upward "got it!"
      tone("sine", 420, 880, 0.22, 0.28);
    }
  };

  const setMuted = (value: boolean): void => {
    muted = value;
  };

  const unlock = (): void => {
    const audio = ensureCtx();
    if (audio.state === "suspended") {
      void audio.resume();
    }
  };

  return { play, setMuted, unlock };
};

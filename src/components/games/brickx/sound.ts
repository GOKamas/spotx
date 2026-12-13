/**
 * Μικροί "8-bit" ήχοι με Web Audio — χωρίς αρχεία ήχου.
 * Χαμηλή ένταση, για να "δένουν" με το ραδιόφωνο αν παίζει από πίσω.
 */
import type { GameEvent } from './engine';

let ctx: AudioContext | null = null;

/** Πρέπει να κληθεί μέσα σε κλικ/tap (αλλιώς ο browser δεν αφήνει ήχο) */
export function unlockAudio() {
  if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function beep(freq: number, ms: number, type: OscillatorType = 'square', vol = 0.05, slideTo?: number) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + ms / 1000);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + ms / 1000 + 0.02);
}

let lastBrick = 0;
let combo = 0;

export function playEvents(events: GameEvent[]) {
  if (!ctx) return;
  const now = performance.now();
  for (const e of new Set(events)) {
    switch (e) {
      case 'paddle':
        combo = 0;
        beep(330, 70, 'square', 0.05);
        break;
      case 'wall':
        beep(200, 40, 'square', 0.025);
        break;
      case 'brick':
        // διαδοχικά τούβλα χωρίς να αγγίξει ρακέτα = όλο και πιο ψηλή νότα
        combo = now - lastBrick < 1500 ? Math.min(combo + 1, 12) : 0;
        lastBrick = now;
        beep(520 * Math.pow(2, combo / 12), 80, 'square', 0.05);
        break;
      case 'metal':
        beep(1200, 60, 'triangle', 0.04);
        break;
      case 'power':
        beep(440, 90, 'square', 0.05, 1320);
        break;
      case 'launch':
        beep(660, 60, 'square', 0.04);
        break;
      case 'lose':
        beep(300, 450, 'sawtooth', 0.05, 60);
        break;
      case 'over':
        beep(220, 900, 'sawtooth', 0.06, 40);
        break;
      case 'clear':
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 140, 'square', 0.05), i * 110));
        break;
    }
  }
}

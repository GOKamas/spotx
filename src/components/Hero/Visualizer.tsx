'use client';
import { useEffect, useRef } from 'react';
import { useRadio } from '@/components/radio/RadioProvider';

/**
 * LED visualizer για το "παράθυρο" του κασετόφωνου.
 * - Desktop: κινείται με τον πραγματικό ήχο (AnalyserNode).
 * - Κινητά: προσομοίωση στο ρυθμό (~125 BPM), γιατί εκεί δεν περνάμε τον ήχο από Web Audio.
 */

const GREEN = '#3dff6e';
const ORANGE = '#ff9a1a';
const RED = '#ff2626';

const BEAT_MS = 480; // ~125 BPM για την προσομοίωση

function segmentColor(row: number, rows: number) {
  const r = row / (rows - 1); // 0 = κάτω, 1 = πάνω
  if (r < 0.6) return GREEN;
  if (r < 0.85) return ORANGE;
  return RED;
}

export default function Visualizer({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { analyser, status } = useRadio();
  const playing = status === 'playing';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let bars = 24;
    let rows = 7;
    let levels = new Float32Array(bars);
    let peaks = new Float32Array(bars);
    let peakHold = new Float32Array(bars);
    const freq: Uint8Array<ArrayBuffer> | null = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let bandEdges: number[] = [];
    let last = performance.now();
    let silentFrames = 0;

    // ---- Ανίχνευση "χτυπήματος" (kick) από τα μπάσα → κουνάει ηχεία & μωβ στεφάνι ----
    const hero = canvas.closest('section');
    let bassFast = 0; // ακολουθεί γρήγορα τα μπάσα
    let bassSlow = 0; // ο "μέσος όρος" των μπάσων τα τελευταία δευτερόλεπτα
    let beat = 0; // 0..1: πόσο δυνατό είναι το χτύπημα αυτή τη στιγμή
    let bassFrom = 0;
    let bassTo = 0;
    if (analyser && freq) {
      const binHz = analyser.context.sampleRate / 2 / freq.length;
      bassFrom = Math.max(1, Math.floor(40 / binHz));
      bassTo = Math.max(bassFrom + 1, Math.ceil(160 / binHz));
    }
    const reactive = Boolean(analyser && playing && hero);
    if (hero) {
      if (reactive) hero.dataset.reactive = '1';
      else delete hero.dataset.reactive;
    }

    // Λογαριθμικές ζώνες από ~40Hz ως ~14kHz (όπως στα πραγματικά spectrum meters)
    const computeBands = () => {
      if (!analyser || !freq) return;
      const nyquist = analyser.context.sampleRate / 2;
      const lo = 40;
      const hi = 14000;
      bandEdges = Array.from({ length: bars + 1 }, (_, i) => {
        const f = lo * Math.pow(hi / lo, i / bars);
        return Math.min(freq!.length - 1, Math.round((f / nyquist) * freq!.length));
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      // πόσες μπάρες/κουτάκια χωράνε ώστε να φαίνονται καθαρά
      bars = Math.max(10, Math.min(32, Math.round(w / 15)));
      rows = Math.max(4, Math.min(8, Math.round(h / 5)));
      levels = new Float32Array(bars);
      peaks = new Float32Array(bars);
      peakHold = new Float32Array(bars);
      computeBands();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const targetLevels = (now: number): Float32Array => {
      const out = new Float32Array(bars);
      if (analyser && freq) {
        analyser.getByteFrequencyData(freq);

        // μπάσα 40–160 Hz
        let bassSum = 0;
        for (let k = bassFrom; k < bassTo; k++) bassSum += freq[k];
        const bass = bassSum / (bassTo - bassFrom) / 255;
        bassFast += (bass - bassFast) * (bass > bassFast ? 0.7 : 0.25);
        bassSlow += (bass - bassSlow) * 0.03;
        // χτύπημα = πόσο πάνω από τον μέσο όρο πετάχτηκαν τα μπάσα
        const onset = Math.min(1, Math.max(0, (bassFast - bassSlow * 1.02) * 4.5));
        beat = Math.max(onset, beat * 0.86);
        for (let b = 0; b < bars; b++) {
          const from = bandEdges[b];
          const to = Math.max(from + 1, bandEdges[b + 1]);
          let sum = 0;
          for (let k = from; k < to; k++) sum += freq[k];
          const avg = sum / (to - from) / 255;
          // οι ψηλές συχνότητες έχουν λιγότερη ενέργεια — τις "σηκώνουμε" λίγο
          const tilt = 0.85 + (b / bars) * 0.55;
          out[b] = Math.min(1, Math.pow(avg * tilt, 1.6) * 1.35);
        }
        return out;
      }
      // ---- Προσομοίωση ----
      const t = now / 1000;
      const phase = (now % BEAT_MS) / BEAT_MS;
      const kick = Math.exp(-phase * 7);
      const bar4 = Math.floor(now / BEAT_MS) % 4;
      const accent = bar4 === 0 ? 1 : bar4 === 2 ? 0.85 : 0.65;
      for (let b = 0; b < bars; b++) {
        const x = b / (bars - 1);
        const shape = 0.75 - x * 0.45; // μπάσα πιο ψηλά
        const wobble = 0.18 * Math.sin(t * 2.1 + b * 0.9) + 0.12 * Math.sin(t * 5.3 + b * 2.3);
        const hats = x > 0.6 ? 0.25 * Math.exp(-(((now + BEAT_MS / 2) % BEAT_MS) / BEAT_MS) * 9) : 0;
        const noise = (Math.random() - 0.5) * 0.12;
        out[b] = Math.max(0, Math.min(1, (shape * 0.6 + kick * accent * (1 - x * 0.6) * 0.75 + wobble * 0.6 + hats + noise) * 1.25));
      }
      return out;
    };

    const draw = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const target = playing ? targetLevels(now) : new Float32Array(bars);
      let energy = 0;
      for (let b = 0; b < bars; b++) {
        // γρήγορο ανέβασμα, πιο αργό πέσιμο (σαν πραγματικά LED meters)
        const k = target[b] > levels[b] ? 0.6 : 0.18;
        levels[b] += (target[b] - levels[b]) * k;
        energy += levels[b];
        // peak hold
        if (levels[b] >= peaks[b]) {
          peaks[b] = levels[b];
          peakHold[b] = 420;
        } else if (peakHold[b] > 0) {
          peakHold[b] -= dt;
        } else {
          peaks[b] = Math.max(levels[b], peaks[b] - dt * 0.0011);
        }
      }

      const padX = W * 0.012;
      const padY = H * 0.12;
      const colW = (W - padX * 2) / bars;
      const segH = (H - padY * 2) / rows;
      const gapX = Math.max(1, colW * 0.22);
      const gapY = Math.max(1, segH * 0.28);

      for (let b = 0; b < bars; b++) {
        const lit = Math.round(levels[b] * rows);
        const peakRow = Math.min(rows - 1, Math.round(peaks[b] * rows) - 1);
        const x = padX + b * colW + gapX / 2;
        for (let r = 0; r < rows; r++) {
          const y = H - padY - (r + 1) * segH + gapY / 2;
          const color = segmentColor(r, rows);
          const on = r < lit;
          const isPeak = r === peakRow && peakRow >= lit && peaks[b] > 0.05;
          if (on || isPeak) {
            ctx.globalAlpha = 1;
            // η κορυφή (peak) είναι πάντα πορτοκαλί ή κόκκινη
            ctx.fillStyle = isPeak && color === GREEN ? ORANGE : color;
            ctx.shadowColor = ctx.fillStyle;
            ctx.shadowBlur = segH * 0.9;
          } else {
            ctx.globalAlpha = 0.13;
            ctx.fillStyle = color;
            ctx.shadowBlur = 0;
          }
          ctx.fillRect(x, y, colW - gapX, segH - gapY);
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (reactive && hero) {
        hero.style.setProperty('--kick', beat.toFixed(3));
        hero.style.setProperty('--bass', bassFast.toFixed(3));
      }

      // Όταν σταματήσει και σβήσουν όλα, σταματάμε και το loop (0 CPU)
      silentFrames = !playing && energy < 0.01 ? silentFrames + 1 : 0;
      if (silentFrames < 30) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (hero) {
        delete hero.dataset.reactive;
        hero.style.removeProperty('--kick');
        hero.style.removeProperty('--bass');
      }
    };
  }, [analyser, playing]);

  return <canvas ref={canvasRef} className={className} style={style} aria-hidden="true" />;
}

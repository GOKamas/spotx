'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { H, POWER_LABEL, W, newGame, nextLevel, start, step, type Input, type Phase, type State } from './engine';
import { LEVELS } from './levels';
import { draw } from './render';
import { playEvents, unlockAudio } from './sound';
import styles from './BrickXGame.module.css';

// ---- Ρεκόρ & ρυθμίσεις (localStorage) ----
const HI_KEY = 'spotx_brickx_hi';
const SOUND_KEY = 'spotx_brickx_sound';
const listeners = new Set<() => void>();
const read = (k: string, d: string) => {
  try {
    return localStorage.getItem(k) ?? d;
  } catch {
    return d;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* */
  }
  listeners.forEach((l) => l());
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

interface Hud {
  phase: Phase;
  score: number;
  lives: number;
  level: number;
}

const TAP_MOVE_PX = 10; // πόση κίνηση του δαχτύλου μετράει ακόμα ως "tap"

export default function BrickXGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<State>(newGame());
  const inputRef = useRef<Input>({ targetX: null, left: false, right: false, launch: false });
  const pausedRef = useRef(false);
  const touchRef = useRef<{ id: number; startX: number; lastX: number; moved: number } | null>(null);
  const soundRef = useRef(true);

  const [hud, setHud] = useState<Hud>({ phase: 'ready', score: 0, lives: 3, level: 0 });
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [newHi, setNewHi] = useState(false);

  const hi = Number(useSyncExternalStore(subscribe, () => read(HI_KEY, '0'), () => '0'));
  const soundOn = useSyncExternalStore(subscribe, () => read(SOUND_KEY, '1') === '1', () => true);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const setPausedBoth = useCallback((v: boolean) => {
    pausedRef.current = v;
    setPaused(v);
  }, []);

  /** Το "κύριο κουμπί": ξεκίνα / ρίξε μπάλα / επόμενο επίπεδο / ξανά */
  const primaryAction = useCallback(() => {
    if (soundRef.current) unlockAudio();
    const s = stateRef.current;
    if (pausedRef.current) return setPausedBoth(false);
    if (s.phase === 'ready') stateRef.current = start(s);
    else if (s.phase === 'cleared') stateRef.current = nextLevel(s);
    else if (s.phase === 'over' || s.phase === 'won') {
      stateRef.current = start(newGame());
      setNewHi(false);
    } else inputRef.current.launch = true;
  }, [setPausedBoth]);

  // ---- Ο βρόχος του παιχνιδιού ----
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = performance.now();
    let prev: Hud = { phase: 'ready', score: 0, lives: 3, level: 0 };
    let toastTimer: ReturnType<typeof setTimeout> | null = null;

    const frame = (now: number) => {
      const dt = now - last;
      last = now;
      const s = stateRef.current;
      if (!pausedRef.current) {
        step(s, dt, inputRef.current);
        inputRef.current.launch = false;
        inputRef.current.targetX = null;
        if (soundRef.current) playEvents(s.events);

        if (s.events.includes('power') && s.lastPower) {
          setToast(POWER_LABEL[s.lastPower]);
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(() => setToast(null), 1400);
        }
        if (s.phase === 'over' && prev.phase !== 'over') {
          const best = Number(read(HI_KEY, '0'));
          if (s.score > best) {
            write(HI_KEY, String(s.score));
            setNewHi(best > 0);
          }
        }
      }
      draw(ctx, s, now);

      // ενημερώνουμε το React μόνο όταν αλλάζει κάτι στο HUD
      if (s.phase !== prev.phase || s.score !== prev.score || s.lives !== prev.lives || s.level !== prev.level) {
        prev = { phase: s.phase, score: s.score, lives: s.lives, level: s.level };
        setHud(prev);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // παύση όταν φεύγεις από την καρτέλα
    const onVisibility = () => {
      const p = stateRef.current.phase;
      if (document.hidden && (p === 'play' || p === 'serve')) setPausedBoth(true);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      if (toastTimer) clearTimeout(toastTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [setPausedBoth]);

  // ---- Πληκτρολόγιο ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent, down: boolean) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return; // π.χ. όταν γράφεις στο chat
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') inputRef.current.left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') inputRef.current.right = down;
      else if ((k === ' ' || k === 'Enter') && down) primaryAction();
      else if ((k === 'p' || k === 'P' || k === 'Escape') && down) {
        const p = stateRef.current.phase;
        if (p === 'play' || p === 'serve') setPausedBoth(!pausedRef.current);
      } else return;
      // να μην κάνει scroll η σελίδα με space/βελάκια όσο παίζεις
      const p = stateRef.current.phase;
      if (p !== 'over' && p !== 'won') e.preventDefault();
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [primaryAction, setPausedBoth]);

  // ---- Ποντίκι & αφή ----
  const toLogicalX = (clientX: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * W;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      primaryAction();
      return;
    }
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    touchRef.current = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, moved: 0 };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      inputRef.current.targetX = toLogicalX(e.clientX);
      return;
    }
    const t = touchRef.current;
    if (!t || t.id !== e.pointerId) return;
    // στο κινητό: η ρακέτα κινείται όσο σέρνεις το δάχτυλο (σχετικά), όχι κάτω από το δάχτυλο
    const rect = canvasRef.current!.getBoundingClientRect();
    const dx = ((e.clientX - t.lastX) / rect.width) * W * 1.35;
    t.lastX = e.clientX;
    t.moved += Math.abs(e.clientX - t.startX) > TAP_MOVE_PX ? 1 : 0;
    inputRef.current.targetX = stateRef.current.paddleX + dx;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const t = touchRef.current;
    if (e.pointerType !== 'mouse' && t && t.id === e.pointerId) {
      if (t.moved === 0) primaryAction(); // tap = ρίξε μπάλα / ξεκίνα
      touchRef.current = null;
    }
  };

  const levelName = LEVELS[hud.level % LEVELS.length].name;
  const active = hud.phase === 'play' || hud.phase === 'serve';

  return (
    <div className={styles.wrap}>
      {/* ---- HUD ---- */}
      <div className={styles.hud}>
        <div className={styles.stat}>
          <span>ΣΚΟΡ</span>
          <strong className={styles.lcd}>{String(hud.score).padStart(6, '0')}</strong>
        </div>
        <div className={styles.stat}>
          <span>ΕΠΙΠΕΔΟ</span>
          <strong>{hud.level + 1}</strong>
        </div>
        <div className={styles.stat}>
          <span>ΖΩΕΣ</span>
          <strong className={styles.lives} aria-label={`${hud.lives} ζωές`}>
            {Array.from({ length: Math.max(0, hud.lives) }, (_, i) => (
              <i key={i} />
            ))}
          </strong>
        </div>
        <div className={styles.stat}>
          <span>ΡΕΚΟΡ</span>
          <strong className={styles.lcd}>{String(hi).padStart(6, '0')}</strong>
        </div>
      </div>

      {/* ---- Οθόνη ---- */}
      <div className={styles.screen}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="BRICK X — οθόνη παιχνιδιού"
        />

        {toast && <div className={styles.toast}>{toast}</div>}

        {hud.phase === 'serve' && !paused && (
          <div className={styles.hint}>
            <span className={styles.hintDesk}>ΚΛΙΚ ή SPACE για να ρίξεις τη μπάλα</span>
            <span className={styles.hintMob}>ΠΑΤΑ για να ρίξεις τη μπάλα · ΣΥΡΕ για να κινηθείς</span>
          </div>
        )}

        {hud.phase === 'ready' && (
          <button className={styles.overlay} onClick={primaryAction}>
            <strong className={styles.logo}>
              BRICK <span>X</span>
            </strong>
            <span className={styles.big}>ΠΑΤΑ ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ</span>
            <span className={`${styles.small} ${styles.hintDesk}`}>Ποντίκι ή ← → για τη ρακέτα · P για παύση</span>
            <span className={`${styles.small} ${styles.hintMob}`}>Σύρε το δάχτυλο για να κινήσεις τη ρακέτα</span>
          </button>
        )}

        {hud.phase === 'cleared' && (
          <button className={styles.overlay} onClick={primaryAction}>
            <span className={styles.kicker}>ΕΠΙΠΕΔΟ {hud.level + 1} — ΚΑΘΑΡΟ!</span>
            <strong className={styles.big}>ΕΠΟΜΕΝΟ: {LEVELS[(hud.level + 1) % LEVELS.length].name}</strong>
            <span className={styles.small}>Πάτα για να συνεχίσεις</span>
          </button>
        )}

        {(hud.phase === 'over' || hud.phase === 'won') && (
          <div className={styles.overlay}>
            <strong className={styles.gameOver}>{hud.phase === 'won' ? 'ΤΑ ΣΠΑΣΕΣ ΟΛΑ!' : 'GAME OVER'}</strong>
            <span className={styles.big}>ΣΚΟΡ {hud.score}</span>
            {newHi && <span className={styles.record}>🏆 ΝΕΟ ΡΕΚΟΡ!</span>}
            <span className={styles.small}>Έφτασες στο επίπεδο {hud.level + 1}: {levelName}</span>
            <button className={styles.again} onClick={primaryAction}>
              ΠΑΙΞΕ ΞΑΝΑ
            </button>
          </div>
        )}

        {paused && (
          <button className={styles.overlay} onClick={() => setPausedBoth(false)}>
            <strong className={styles.big}>ΠΑΥΣΗ</strong>
            <span className={styles.small}>Πάτα για να συνεχίσεις</span>
          </button>
        )}
      </div>

      {/* ---- Κουμπιά ---- */}
      <div className={styles.controls}>
        <button onClick={() => setPausedBoth(!paused)} disabled={!active}>
          {paused ? '▶ ΣΥΝΕΧΕΙΑ' : '❚❚ ΠΑΥΣΗ'}
        </button>
        <button
          onClick={() => {
            write(SOUND_KEY, soundOn ? '0' : '1');
            if (!soundOn) unlockAudio();
          }}
          aria-pressed={soundOn}
        >
          {soundOn ? '🔊 ΗΧΟΙ ON' : '🔇 ΗΧΟΙ OFF'}
        </button>
      </div>

      <ul className={styles.legend}>
        <li>
          <b style={{ background: '#33d6ff' }}>E</b> μεγάλη ρακέτα
        </li>
        <li>
          <b style={{ background: '#ff4fb8' }}>M</b> 3 μπάλες
        </li>
        <li>
          <b style={{ background: '#ff9a1a' }}>S</b> αργή μπάλα
        </li>
        <li>
          <b style={{ background: '#3dff6e' }}>C</b> κόλλα
        </li>
        <li>
          <b style={{ background: '#ff2a2a' }}>♥</b> +1 ζωή
        </li>
      </ul>
    </div>
  );
}

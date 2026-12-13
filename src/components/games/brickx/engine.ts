/**
 * BRICK X — η "μηχανή" του παιχνιδιού. Καθαρή λογική, χωρίς React/DOM,
 * ώστε να τρέχει και σε tests. Όλες οι μονάδες είναι "λογικά pixels" (W × H)
 * και ο χρόνος σε milliseconds.
 */
import { LEVELS } from './levels';

export const W = 480;
export const H = 640;

const SIDE = 16; // περιθώριο τούβλων από τα πλάγια
const TOP = 64; // πού ξεκινάνε τα τούβλα
const COLS = 11;
export const BRICK_W = (W - SIDE * 2) / COLS;
export const BRICK_H = 18;
const BRICK_GAP = 3;

const PADDLE_Y = H - 42;
export const PADDLE_H = 13;
const PADDLE_W = 84;
const PADDLE_W_BIG = 128;
const PADDLE_KEY_SPEED = 0.62; // px/ms με τα βελάκια

export const BALL_R = 6;
const BALL_SPEED = 0.33;
const BALL_SPEED_MAX = 0.58;
const BALL_SPEED_SLOW = 0.24;
const BALL_ACCEL = 0.0000045; // η μπάλα επιταχύνει σιγά-σιγά

const POWERUP_CHANCE = 0.13;
const POWERUP_SPEED = 0.13;
const POWERUP_MS = 15_000; // διάρκεια E / S / C
const MAX_LIVES = 5;

export type BrickKind = 'r' | 'o' | 'y' | 'g' | 'c' | 'p' | 'w' | 's' | 'G';
export type PowerKind = 'E' | 'M' | 'S' | 'C' | 'L';
export type Phase = 'ready' | 'serve' | 'play' | 'cleared' | 'over' | 'won';
export type GameEvent = 'paddle' | 'wall' | 'brick' | 'metal' | 'lose' | 'power' | 'clear' | 'over' | 'launch';

export interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: BrickKind;
  hits: number; // πόσα χτυπήματα θέλει ακόμα (Infinity για χρυσό)
  flash: number; // ms λάμψης όταν χτυπηθεί
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  stuck: boolean; // πάνω στη ρακέτα (σερβίς ή "κόλλα")
  offset: number; // θέση πάνω στη ρακέτα όταν είναι κολλημένη
}

export interface Capsule {
  x: number;
  y: number;
  kind: PowerKind;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface State {
  phase: Phase;
  level: number;
  score: number;
  lives: number;
  bricks: Brick[];
  balls: Ball[];
  capsules: Capsule[];
  particles: Particle[];
  paddleX: number; // κέντρο ρακέτας
  paddleW: number;
  speed: number;
  timers: { E: number; S: number; C: number };
  events: GameEvent[];
  /** το τελευταίο power-up που μαζεύτηκε (για το μήνυμα στην οθόνη) */
  lastPower: PowerKind | null;
}

export interface Input {
  /** θέση ποντικιού/δαχτύλου σε λογικά pixels (null = δεν κουνήθηκε) */
  targetX: number | null;
  left: boolean;
  right: boolean;
  /** "ρίξε τη μπάλα" (κλικ, tap ή space) */
  launch: boolean;
}

export const COLORS: Record<BrickKind, string> = {
  r: '#ff2a2a',
  o: '#ff9a1a',
  y: '#ffd400',
  g: '#3dff6e',
  c: '#33d6ff',
  p: '#ff4fb8',
  w: '#f4f4f4',
  s: '#b9c0c8',
  G: '#d4a017',
};

const POINTS: Record<BrickKind, number> = { r: 90, o: 80, y: 70, g: 60, c: 50, p: 100, w: 50, s: 50, G: 0 };

export const POWER_LABEL: Record<PowerKind, string> = {
  E: 'ΜΕΓΑΛΗ ΡΑΚΕΤΑ',
  M: 'ΤΡΙΠΛΗ ΜΠΑΛΑ',
  S: 'ΑΡΓΗ ΜΠΑΛΑ',
  C: 'ΚΟΛΛΑ',
  L: '+1 ΖΩΗ',
};

// ---------- Δημιουργία ----------
function buildLevel(index: number): Brick[] {
  const rows = LEVELS[index % LEVELS.length].rows;
  const bricks: Brick[] = [];
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === '.') return;
      const kind = ch as BrickKind;
      bricks.push({
        x: SIDE + c * BRICK_W + BRICK_GAP / 2,
        y: TOP + r * (BRICK_H + BRICK_GAP),
        w: BRICK_W - BRICK_GAP,
        h: BRICK_H,
        kind,
        // τα ασημένια γίνονται πιο σκληρά στα επόμενα επίπεδα
        hits: kind === 'G' ? Infinity : kind === 's' ? 2 + Math.floor(index / 4) : 1,
        flash: 0,
      });
    });
  });
  return bricks;
}

function stuckBall(): Ball {
  return { x: W / 2, y: PADDLE_Y - BALL_R, vx: 0, vy: 0, stuck: true, offset: 10 };
}

export function newGame(): State {
  return {
    phase: 'ready',
    level: 0,
    score: 0,
    lives: 3,
    bricks: buildLevel(0),
    balls: [stuckBall()],
    capsules: [],
    particles: [],
    paddleX: W / 2,
    paddleW: PADDLE_W,
    speed: BALL_SPEED,
    timers: { E: 0, S: 0, C: 0 },
    events: [],
    lastPower: null,
  };
}

/** Επόμενο επίπεδο (μετά το "ΕΠΙΠΕΔΟ ΚΑΘΑΡΟ") */
export function nextLevel(s: State): State {
  const level = s.level + 1;
  return {
    ...s,
    phase: 'serve',
    level,
    bricks: buildLevel(level),
    balls: [stuckBall()],
    capsules: [],
    paddleW: PADDLE_W,
    // κάθε φορά που τελειώνουν όλα τα επίπεδα, ξαναρχίζουν πιο γρήγορα
    speed: BALL_SPEED + Math.floor(level / LEVELS.length) * 0.04,
    timers: { E: 0, S: 0, C: 0 },
  };
}

export const remaining = (s: State) => s.bricks.filter((b) => b.kind !== 'G').length;

// ---------- Βοηθητικά ----------
function setVelocity(ball: Ball, speed: number, angle: number) {
  // angle: 0 = κατακόρυφα πάνω, θετικό = προς τα δεξιά
  ball.vx = speed * Math.sin(angle);
  ball.vy = -speed * Math.cos(angle);
}

function normalize(ball: Ball, speed: number) {
  const len = Math.hypot(ball.vx, ball.vy) || 1;
  ball.vx = (ball.vx / len) * speed;
  ball.vy = (ball.vy / len) * speed;
  // ποτέ σχεδόν οριζόντια (αλλιώς η μπάλα πηγαινοέρχεται για πάντα)
  const minVy = speed * 0.32;
  if (Math.abs(ball.vy) < minVy) {
    ball.vy = Math.sign(ball.vy || -1) * minVy;
    ball.vx = Math.sign(ball.vx || 1) * Math.sqrt(speed * speed - minVy * minVy);
  }
}

function burst(s: State, x: number, y: number, color: string, n = 10, random = Math.random) {
  for (let i = 0; i < n; i++) {
    const a = random() * Math.PI * 2;
    const v = 0.05 + random() * 0.2;
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 400 + random() * 300, color });
  }
}

function currentSpeed(s: State) {
  return s.timers.S > 0 ? BALL_SPEED_SLOW : s.speed;
}

// ---------- Ο κύκλος του παιχνιδιού ----------
/**
 * Προχωράει το παιχνίδι κατά dt ms. Αλλάζει το state "επί τόπου" (για ταχύτητα
 * σε 60fps) και επιστρέφει το ίδιο αντικείμενο. Τα events είναι για ήχους.
 */
export function step(s: State, dt: number, input: Input, random: () => number = Math.random): State {
  s.events = [];
  dt = Math.min(dt, 34); // αν "κολλήσει" ο browser, δεν πηδάμε μπροστά

  // σωματίδια & λάμψεις τρέχουν πάντα (ωραία και στα overlays)
  s.particles = s.particles.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.0006 * dt;
    p.life -= dt;
    return p.life > 0;
  });
  for (const b of s.bricks) if (b.flash > 0) b.flash -= dt;

  if (s.phase === 'ready' || s.phase === 'cleared' || s.phase === 'over' || s.phase === 'won') return s;

  // ---- Ρακέτα ----
  const half = s.paddleW / 2;
  if (input.targetX !== null) s.paddleX = input.targetX;
  if (input.left) s.paddleX -= PADDLE_KEY_SPEED * dt;
  if (input.right) s.paddleX += PADDLE_KEY_SPEED * dt;
  s.paddleX = Math.max(half, Math.min(W - half, s.paddleX));

  // ---- Χρονόμετρα power-ups ----
  for (const k of ['E', 'S', 'C'] as const) if (s.timers[k] > 0) s.timers[k] = Math.max(0, s.timers[k] - dt);
  const targetW = s.timers.E > 0 ? PADDLE_W_BIG : PADDLE_W;
  s.paddleW += (targetW - s.paddleW) * Math.min(1, dt / 120);

  // Η μπάλα επιταχύνει όσο παίζεις
  if (s.phase === 'play') s.speed = Math.min(BALL_SPEED_MAX, s.speed + BALL_ACCEL * dt);
  const speed = currentSpeed(s);

  // ---- Κολλημένες μπάλες ακολουθούν τη ρακέτα ----
  for (const ball of s.balls) {
    if (!ball.stuck) continue;
    ball.x = s.paddleX + ball.offset;
    ball.y = PADDLE_Y - BALL_R;
    if (input.launch) {
      ball.stuck = false;
      // ρίχνει λίγο προς την πλευρά που ήταν πάνω στη ρακέτα
      setVelocity(ball, speed, Math.max(-0.9, Math.min(0.9, (ball.offset / (s.paddleW / 2)) * 0.9)) || 0.25);
      s.events.push('launch');
      if (s.phase === 'serve') s.phase = 'play';
    }
  }

  // ---- Κίνηση μπάλας σε μικρά βήματα (για να μην "περνάει" μέσα από τούβλα) ----
  for (const ball of s.balls) {
    if (ball.stuck) continue;
    normalize(ball, speed);
    const dist = speed * dt;
    const steps = Math.max(1, Math.ceil(dist / (BALL_R * 0.5)));
    const sub = dt / steps;

    for (let i = 0; i < steps; i++) {
      ball.x += ball.vx * sub;
      ball.y += ball.vy * sub;

      // τοίχοι
      if (ball.x < BALL_R) {
        ball.x = BALL_R;
        ball.vx = Math.abs(ball.vx);
        s.events.push('wall');
      } else if (ball.x > W - BALL_R) {
        ball.x = W - BALL_R;
        ball.vx = -Math.abs(ball.vx);
        s.events.push('wall');
      }
      if (ball.y < BALL_R) {
        ball.y = BALL_R;
        ball.vy = Math.abs(ball.vy);
        s.events.push('wall');
      }

      // ρακέτα
      const pLeft = s.paddleX - s.paddleW / 2;
      if (
        ball.vy > 0 &&
        ball.y + BALL_R >= PADDLE_Y &&
        ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
        ball.x >= pLeft - BALL_R &&
        ball.x <= pLeft + s.paddleW + BALL_R
      ) {
        // όσο πιο έξω χτυπάει, τόσο πιο πλάγια φεύγει (έως 62°)
        const hit = Math.max(-1, Math.min(1, (ball.x - s.paddleX) / (s.paddleW / 2)));
        ball.y = PADDLE_Y - BALL_R;
        setVelocity(ball, speed, hit * 1.08);
        s.events.push('paddle');
        if (s.timers.C > 0) {
          ball.stuck = true;
          ball.offset = ball.x - s.paddleX;
          break;
        }
      }

      // τούβλα: ελέγχουμε μόνο ένα χτύπημα ανά βήμα
      for (const b of s.bricks) {
        const cx = Math.max(b.x, Math.min(ball.x, b.x + b.w));
        const cy = Math.max(b.y, Math.min(ball.y, b.y + b.h));
        const dx = ball.x - cx;
        const dy = ball.y - cy;
        if (dx * dx + dy * dy > BALL_R * BALL_R) continue;

        // από ποια πλευρά ήρθε; (η μικρότερη "διείσδυση" κερδίζει)
        const overlapX = Math.min(ball.x + BALL_R - b.x, b.x + b.w - (ball.x - BALL_R));
        const overlapY = Math.min(ball.y + BALL_R - b.y, b.y + b.h - (ball.y - BALL_R));
        if (overlapX < overlapY) {
          ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
          ball.x += ball.vx > 0 ? overlapX : -overlapX;
        } else {
          ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
          ball.y += ball.vy > 0 ? overlapY : -overlapY;
        }

        b.flash = 120;
        if (b.kind === 'G') {
          s.events.push('metal');
        } else {
          b.hits -= 1;
          if (b.hits <= 0) {
            s.score += b.kind === 's' ? 50 * (s.level + 1) : POINTS[b.kind];
            burst(s, b.x + b.w / 2, b.y + b.h / 2, COLORS[b.kind], 12, random);
            s.bricks = s.bricks.filter((x) => x !== b);
            s.events.push('brick');
            if (random() < POWERUP_CHANCE) {
              const kinds: PowerKind[] = ['E', 'E', 'M', 'M', 'S', 'C', 'L'];
              s.capsules.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, kind: kinds[Math.floor(random() * kinds.length)] });
            }
          } else {
            s.events.push('metal');
          }
        }
        break;
      }
    }
  }

  // ---- Χαμένες μπάλες ----
  s.balls = s.balls.filter((b) => b.y - BALL_R <= H);
  if (s.balls.length === 0) {
    s.lives -= 1;
    s.capsules = [];
    s.timers = { E: 0, S: 0, C: 0 };
    burst(s, s.paddleX, PADDLE_Y, '#ff2a2a', 24, random);
    if (s.lives <= 0) {
      s.phase = 'over';
      s.events.push('over');
    } else {
      s.phase = 'serve';
      s.balls = [stuckBall()];
      s.events.push('lose');
    }
    return s;
  }

  // ---- Power-ups που πέφτουν ----
  const pLeft = s.paddleX - s.paddleW / 2;
  s.capsules = s.capsules.filter((c) => {
    c.y += POWERUP_SPEED * dt;
    const caught = c.y + 8 >= PADDLE_Y && c.y - 8 <= PADDLE_Y + PADDLE_H && c.x >= pLeft - 10 && c.x <= pLeft + s.paddleW + 10;
    if (caught) {
      applyPower(s, c.kind);
      s.score += 100;
      s.events.push('power');
      return false;
    }
    return c.y < H + 20;
  });

  // ---- Τέλος επιπέδου ----
  if (remaining(s) === 0) {
    s.phase = s.level + 1 >= LEVELS.length * 3 ? 'won' : 'cleared';
    s.capsules = [];
    s.events.push('clear');
  }
  return s;
}

function applyPower(s: State, kind: PowerKind) {
  s.lastPower = kind;
  switch (kind) {
    case 'E':
      s.timers.E = POWERUP_MS;
      break;
    case 'S':
      s.timers.S = POWERUP_MS;
      break;
    case 'C':
      s.timers.C = POWERUP_MS;
      break;
    case 'L':
      s.lives = Math.min(MAX_LIVES, s.lives + 1);
      break;
    case 'M': {
      // κάθε μπάλα που κινείται γίνεται τρεις
      const moving = s.balls.filter((b) => !b.stuck);
      const source = moving.length ? moving : s.balls;
      const extra: Ball[] = [];
      for (const b of source.slice(0, 3)) {
        const angle = Math.atan2(b.vx, -b.vy);
        for (const d of [-0.45, 0.45]) {
          const nb: Ball = { ...b, stuck: false };
          setVelocity(nb, currentSpeed(s), angle + d);
          if (nb.vy > 0 && b.stuck) nb.vy = -nb.vy;
          extra.push(nb);
        }
      }
      s.balls = [...s.balls, ...extra].slice(0, 9);
      break;
    }
  }
}

/** Ξεκινάει το παιχνίδι από την οθόνη "ΠΑΤΑ ΓΙΑ ΝΑ ΞΕΚΙΝΗΣΕΙΣ" */
export function start(s: State): State {
  return { ...s, phase: 'serve' };
}

export const PADDLE_TOP = PADDLE_Y;

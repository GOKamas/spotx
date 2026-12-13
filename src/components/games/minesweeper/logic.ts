/**
 * Ναρκαλιευτής — καθαρή λογική (χωρίς React), για να είναι εύκολα testable.
 */

export type CellState = 'hidden' | 'revealed' | 'flagged';
export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';
export type LevelId = 'easy' | 'medium' | 'hard';

export interface Level {
  id: LevelId;
  label: string;
  rows: number;
  cols: number;
  mines: number;
}

export const LEVELS: Record<LevelId, Level> = {
  easy: { id: 'easy', label: 'ΕΥΚΟΛΟ', rows: 9, cols: 9, mines: 10 },
  medium: { id: 'medium', label: 'ΜΕΤΡΙΟ', rows: 16, cols: 16, mines: 40 },
  hard: { id: 'hard', label: 'ΔΥΣΚΟΛΟ', rows: 16, cols: 30, mines: 99 },
};

export interface Cell {
  mine: boolean;
  adjacent: number;
  state: CellState;
}

export interface Game {
  level: LevelId;
  rows: number;
  cols: number;
  mines: number;
  cells: Cell[];
  status: GameStatus;
  /** πόσες σημαίες έχει βάλει ο παίκτης */
  flags: number;
  /** η νάρκη που πάτησε (για να τη δείξουμε κόκκινη) */
  exploded: number | null;
  startedAt: number | null;
  finishedAt: number | null;
}

/** Νέο παιχνίδι. Οι νάρκες μπαίνουν στο ΠΡΩΤΟ κλικ, ώστε να είναι πάντα ασφαλές. */
export function newGame(levelId: LevelId, portrait = false): Game {
  const lvl = LEVELS[levelId];
  // Στο κινητό το "δύσκολο" γυρίζει όρθιο (30 γραμμές × 16 στήλες) για να χωράει
  const rows = portrait && lvl.cols > lvl.rows ? lvl.cols : lvl.rows;
  const cols = portrait && lvl.cols > lvl.rows ? lvl.rows : lvl.cols;
  return {
    level: levelId,
    rows,
    cols,
    mines: lvl.mines,
    cells: Array.from({ length: rows * cols }, () => ({ mine: false, adjacent: 0, state: 'hidden' as CellState })),
    status: 'ready',
    flags: 0,
    exploded: null,
    startedAt: null,
    finishedAt: null,
  };
}

export function neighbors(index: number, rows: number, cols: number): number[] {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc);
    }
  }
  return out;
}

/** Τοποθετεί νάρκες αποφεύγοντας το πρώτο κελί ΚΑΙ τους γείτονές του (ανοίγει "τρύπα") */
export function placeMines(game: Game, safeIndex: number, random: () => number = Math.random): Cell[] {
  const { rows, cols, mines } = game;
  const total = rows * cols;
  const safe = new Set([safeIndex, ...neighbors(safeIndex, rows, cols)]);
  // Σε μικρό πίνακα με πολλές νάρκες, αρκεί να είναι ασφαλές μόνο το ίδιο το κελί
  if (total - safe.size < mines) {
    safe.clear();
    safe.add(safeIndex);
  }

  const candidates: number[] = [];
  for (let i = 0; i < total; i++) if (!safe.has(i)) candidates.push(i);
  // Fisher–Yates μόνο για όσες χρειαζόμαστε
  for (let i = 0; i < mines; i++) {
    const j = i + Math.floor(random() * (candidates.length - i));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const mineSet = new Set(candidates.slice(0, mines));

  return game.cells.map((cell, i) => ({
    ...cell,
    mine: mineSet.has(i),
    adjacent: mineSet.has(i) ? 0 : neighbors(i, rows, cols).filter((n) => mineSet.has(n)).length,
  }));
}

/** Ανοίγει κελιά ξεκινώντας από το index (με flood fill στα "0") */
function floodReveal(cells: Cell[], start: number, rows: number, cols: number) {
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    const cell = cells[i];
    if (cell.state !== 'hidden') continue;
    cells[i] = { ...cell, state: 'revealed' };
    if (cell.adjacent === 0 && !cell.mine) {
      for (const n of neighbors(i, rows, cols)) if (cells[n].state === 'hidden') stack.push(n);
    }
  }
}

function finish(game: Game, cells: Cell[], now: number, hitMine: number | null): Game {
  if (hitMine !== null) {
    // Ήττα: δείχνουμε όλες τις νάρκες
    const shown = cells.map((c) => (c.mine && c.state === 'hidden' ? { ...c, state: 'revealed' as CellState } : c));
    return { ...game, cells: shown, status: 'lost', exploded: hitMine, finishedAt: now };
  }
  const safeLeft = cells.some((c) => !c.mine && c.state !== 'revealed');
  if (!safeLeft) {
    // Νίκη: βάζουμε αυτόματα σημαίες σε όλες τις νάρκες
    const flagged = cells.map((c) => (c.mine ? { ...c, state: 'flagged' as CellState } : c));
    return { ...game, cells: flagged, flags: game.mines, status: 'won', finishedAt: now };
  }
  return { ...game, cells };
}

export function reveal(game: Game, index: number, now = Date.now(), random?: () => number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;
  let cells = game.cells;
  let started = game;
  if (game.status === 'ready') {
    cells = placeMines(game, index, random);
    started = { ...game, status: 'playing', startedAt: now };
  }
  const cell = cells[index];
  if (cell.state !== 'hidden') return started === game ? game : { ...started, cells };

  const next = [...cells];
  if (cell.mine) {
    next[index] = { ...cell, state: 'revealed' };
    return finish(started, next, now, index);
  }
  floodReveal(next, index, game.rows, game.cols);
  return finish(started, next, now, null);
}

export function toggleFlag(game: Game, index: number): Game {
  if (game.status === 'won' || game.status === 'lost') return game;
  const cell = game.cells[index];
  if (cell.state === 'revealed') return game;
  const next = [...game.cells];
  const flagging = cell.state === 'hidden';
  next[index] = { ...cell, state: flagging ? 'flagged' : 'hidden' };
  return { ...game, cells: next, flags: game.flags + (flagging ? 1 : -1) };
}

/**
 * "Chord": κλικ σε ανοιχτό αριθμό που έχει γύρω του τόσες σημαίες όσες ο αριθμός
 * → ανοίγει όλους τους υπόλοιπους γείτονες με τη μία.
 */
export function chord(game: Game, index: number, now = Date.now()): Game {
  if (game.status !== 'playing') return game;
  const cell = game.cells[index];
  if (cell.state !== 'revealed' || cell.adjacent === 0) return game;
  const around = neighbors(index, game.rows, game.cols);
  const flagged = around.filter((n) => game.cells[n].state === 'flagged').length;
  if (flagged !== cell.adjacent) return game;

  const next = [...game.cells];
  let hit: number | null = null;
  for (const n of around) {
    if (next[n].state !== 'hidden') continue;
    if (next[n].mine) {
      next[n] = { ...next[n], state: 'revealed' };
      hit = hit ?? n;
    } else {
      floodReveal(next, n, game.rows, game.cols);
    }
  }
  return finish(game, next, now, hit);
}

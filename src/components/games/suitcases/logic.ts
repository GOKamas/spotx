/**
 * ΒΑΛΙΤΣΕΣ (στο πνεύμα του "Deal or No Deal") — καθαρή λογική, χωρίς React.
 * Τα ποσά είναι φανταστικά: παίζεις για τη δόξα (και το ρεκόρ σου).
 */

export const VALUES = [
  0.01, 0.1, 0.5, 1, 5, 10, 50, 100, 250, 500, 750,
  1000, 3000, 5000, 10000, 15000, 20000, 35000, 50000, 75000, 100000, 250000,
];

/** Πόσες βαλίτσες ανοίγεις σε κάθε γύρο πριν τηλεφωνήσει ο Τραπεζίτης */
export const ROUNDS = [5, 3, 3, 3, 3, 3];

/** Πόσο "τσιγκούνης" είναι ο Τραπεζίτης ανά γύρο (ποσοστό της μέσης τιμής) */
const BANKER_FACTOR = [0.22, 0.36, 0.5, 0.64, 0.78, 0.9];

export type Phase = 'pick' | 'open' | 'offer' | 'swap' | 'done';

export interface Suitcase {
  id: number; // 1..22
  value: number;
  opened: boolean;
}

export interface Game {
  cases: Suitcase[];
  phase: Phase;
  /** η βαλίτσα του παίκτη */
  mine: number | null;
  round: number;
  openedThisRound: number;
  /** όλες οι προσφορές μέχρι τώρα (η τελευταία είναι η τρέχουσα) */
  offers: number[];
  /** αν δέχτηκε προσφορά: το ποσό */
  dealt: number | null;
  /** αν άλλαξε βαλίτσα στο τέλος */
  swapped: boolean;
}

function shuffle<T>(arr: T[], random: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newGame(random: () => number = Math.random): Game {
  const values = shuffle(VALUES, random);
  return {
    cases: values.map((value, i) => ({ id: i + 1, value, opened: false })),
    phase: 'pick',
    mine: null,
    round: 0,
    openedThisRound: 0,
    offers: [],
    dealt: null,
    swapped: false,
  };
}

/** Τα ποσά που "ζουν" ακόμα (κλειστές βαλίτσες, μαζί με του παίκτη) */
export function remainingValues(game: Game): number[] {
  return game.cases.filter((c) => !c.opened).map((c) => c.value);
}

/** Στρογγυλεύει σε "τηλεοπτικά" ποσά: 1.234 → 1.200, 23.456 → 23.500 */
export function niceRound(v: number): number {
  if (v < 10) return Math.max(1, Math.round(v));
  if (v < 100) return Math.round(v / 5) * 5;
  if (v < 1000) return Math.round(v / 10) * 10;
  if (v < 10000) return Math.round(v / 100) * 100;
  return Math.round(v / 500) * 500;
}

export function bankerOffer(values: number[], round: number, random: () => number = Math.random): number {
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const factor = BANKER_FACTOR[Math.min(round, BANKER_FACTOR.length - 1)];
  const mood = 0.93 + random() * 0.14; // λίγη "διάθεση" ±7%
  return niceRound(mean * factor * mood);
}

export function casesLeftThisRound(game: Game): number {
  return game.phase === 'open' ? ROUNDS[game.round] - game.openedThisRound : 0;
}

export function pickMine(game: Game, id: number): Game {
  if (game.phase !== 'pick') return game;
  return { ...game, mine: id, phase: 'open' };
}

export function openCase(game: Game, id: number, random: () => number = Math.random): Game {
  if (game.phase !== 'open' || id === game.mine) return game;
  const target = game.cases.find((c) => c.id === id);
  if (!target || target.opened) return game;

  const cases = game.cases.map((c) => (c.id === id ? { ...c, opened: true } : c));
  const openedThisRound = game.openedThisRound + 1;
  const next: Game = { ...game, cases, openedThisRound };

  if (openedThisRound >= ROUNDS[game.round]) {
    const offer = bankerOffer(remainingValues(next), game.round, random);
    return { ...next, phase: 'offer', offers: [...game.offers, offer] };
  }
  return next;
}

export function deal(game: Game): Game {
  if (game.phase !== 'offer') return game;
  return { ...game, phase: 'done', dealt: game.offers[game.offers.length - 1] };
}

export function noDeal(game: Game): Game {
  if (game.phase !== 'offer') return game;
  const round = game.round + 1;
  if (round >= ROUNDS.length) return { ...game, round, openedThisRound: 0, phase: 'swap' };
  return { ...game, round, openedThisRound: 0, phase: 'open' };
}

/** Τελική απόφαση: κρατάς τη βαλίτσα σου ή την αλλάζεις με την τελευταία που έμεινε */
export function finalChoice(game: Game, swap: boolean): Game {
  if (game.phase !== 'swap') return game;
  if (!swap) return { ...game, phase: 'done' };
  const other = game.cases.find((c) => !c.opened && c.id !== game.mine);
  return { ...game, mine: other ? other.id : game.mine, swapped: true, phase: 'done' };
}

export function myValue(game: Game): number | null {
  const c = game.cases.find((x) => x.id === game.mine);
  return c ? c.value : null;
}

/** Τι κερδίζει τελικά ο παίκτης */
export function winnings(game: Game): number | null {
  if (game.phase !== 'done') return null;
  return game.dealt ?? myValue(game);
}

export function formatEuro(v: number): string {
  return new Intl.NumberFormat('el-GR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: v < 1 ? 2 : 0,
    maximumFractionDigits: v < 1 ? 2 : 0,
  }).format(v);
}

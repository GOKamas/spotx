/**
 * "Quiz της εβδομάδας": διαλέγει ένα αντικείμενο που αλλάζει κάθε Δευτέρα (ώρα Ελλάδας).
 * Η σειρά είναι τυχαία αλλά σταθερή μέσα στην εβδομάδα, και κάθε quiz
 * εμφανίζεται μία φορά πριν ξαναρχίσει ο κύκλος.
 */

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// Δευτέρα 5 Ιανουαρίου 1970, 00:00 ώρα Ελλάδας (UTC+2)
const FIRST_MONDAY = Date.UTC(1970, 0, 5) - 2 * 60 * 60 * 1000;

export function weekNumber(date = new Date()): number {
  return Math.floor((date.getTime() - FIRST_MONDAY) / WEEK_MS);
}

// Μικρή γεννήτρια ψευδοτυχαίων με seed (mulberry32)
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function weeklyPick<T extends { _id: string }>(items: T[], date = new Date()): T | null {
  if (items.length === 0) return null;
  const sorted = [...items].sort((a, b) => a._id.localeCompare(b._id));
  const week = weekNumber(date);
  const cycle = Math.floor(week / sorted.length);
  const rand = rng(cycle * 2654435761);
  for (let i = sorted.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  }
  return sorted[week % sorted.length];
}

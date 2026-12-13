'use client';
import { useSyncExternalStore } from 'react';

// Ένα κοινό "ρολόι" για όλο το site: χτυπάει κάθε 10'' (αρκεί για ώρα:λεπτά)
const TICK = 10_000;

const subscribe = (cb: () => void) => {
  const t = setInterval(cb, TICK);
  return () => clearInterval(t);
};
const snapshot = () => Math.floor(Date.now() / TICK);
const serverSnapshot = () => 0;

/** Επιστρέφει την τρέχουσα ώρα, ή null στον server (για να μην έχουμε hydration mismatch) */
export function useClock(): Date | null {
  const tick = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return tick === 0 ? null : new Date(tick * TICK);
}

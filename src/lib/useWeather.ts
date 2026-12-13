'use client';
import { useEffect, useState } from 'react';

export interface Weather {
  city: string;
  temp: number;
  text: string;
  icon: string;
}

// Ένα fetch ανά επίσκεψη, όσα components κι αν ζητήσουν τον καιρό
let pending: Promise<Weather | null> | null = null;

function loadWeather(): Promise<Weather | null> {
  if (!pending) {
    pending = fetch('/api/weather')
      .then((r) => (r.status === 200 ? (r.json() as Promise<Weather>) : null))
      .catch(() => null);
  }
  return pending;
}

/** Καιρός για την τοποθεσία του επισκέπτη (null όσο φορτώνει ή αν δεν υπάρχει κλειδί) */
export function useWeather(enabled = true): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    loadWeather().then((w) => alive && setWeather(w));
    return () => {
      alive = false;
    };
  }, [enabled]);
  return weather;
}

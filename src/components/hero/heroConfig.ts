import type React from 'react';

/**
 * Θέσεις των εφέ πάνω στις εικόνες του hero, σε PIXELS της αρχικής εικόνας.
 *
 * Αν αλλάξεις τις εικόνες desktophero.webp / mobilehero.webp και το κασετόφωνο
 * μετακινηθεί, ενημέρωσε μόνο αυτά τα νούμερα (άνοιξε την εικόνα σε ένα
 * πρόγραμμα, δες τις συντεταγμένες του κέντρου κάθε ηχείου, και τέλος).
 *
 * cone  = το μαύρο πλέγμα του ηχείου (αυτό που "πάλλεται")
 * ring  = το γκρι στεφάνι γύρω του (εκεί ανάβει το ring light)
 */
export interface Speaker {
  cx: number;
  cy: number;
  coneRx: number;
  coneRy: number;
  ringRx: number;
  ringRy: number;
}

export interface HeroArt {
  src: string;
  width: number;
  height: number;
  speakers: [Speaker, Speaker];
  reels: { cx: number; cy: number; r: number }[];
  /** το σκούρο "παράθυρο" πάνω από τα ηχεία — εκεί μπαίνει ο visualizer */
  screen: { x: number; y: number; w: number; h: number };
  /** ορθογώνιο του κασετόφωνου: όλο είναι κουμπί play/stop */
  boombox: { x: number; y: number; w: number; h: number };
}

export const DESKTOP_HERO: HeroArt = {
  src: '/desktophero.webp',
  width: 1200,
  height: 720,
  speakers: [
    { cx: 298, cy: 532, coneRx: 67, coneRy: 63, ringRx: 79, ringRy: 75 },
    { cx: 621, cy: 533, coneRx: 65, coneRy: 62, ringRx: 76, ringRy: 74 },
  ],
  reels: [
    { cx: 436, cy: 502, r: 9 },
    { cx: 488, cy: 502, r: 9 },
  ],
  screen: { x: 293, y: 404, w: 337, h: 29 },
  boombox: { x: 210, y: 382, w: 492, h: 242 },
};

export const MOBILE_HERO: HeroArt = {
  src: '/mobilehero.webp',
  width: 1080,
  height: 1920,
  speakers: [
    { cx: 201, cy: 1160, coneRx: 73, coneRy: 69, ringRx: 87, ringRy: 82 },
    { cx: 559, cy: 1160, coneRx: 71, coneRy: 68, ringRx: 84, ringRy: 81 },
  ],
  reels: [
    { cx: 355, cy: 1125, r: 10 },
    { cx: 410, cy: 1125, r: 10 },
  ],
  screen: { x: 198, y: 1018, w: 368, h: 33 },
  boombox: { x: 106, y: 990, w: 542, h: 268 },
};

type Rect = { x: number; y: number; w: number; h: number };

/**
 * Δίνει CSS μεταβλητές (σε ποσοστά της εικόνας) για ένα στοιχείο,
 * με ξεχωριστές τιμές για desktop (-d) και κινητό (-m).
 */
export function rectVars(d: Rect, dArt: HeroArt, m: Rect, mArt: HeroArt): React.CSSProperties {
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
  return {
    '--x-d': pct(d.x, dArt.width),
    '--y-d': pct(d.y, dArt.height),
    '--w-d': pct(d.w, dArt.width),
    '--h-d': pct(d.h, dArt.height),
    '--x-m': pct(m.x, mArt.width),
    '--y-m': pct(m.y, mArt.height),
    '--w-m': pct(m.w, mArt.width),
    '--h-m': pct(m.h, mArt.height),
  } as React.CSSProperties;
}

export const ringRect = (s: Speaker): Rect => ({
  x: s.cx - s.ringRx,
  y: s.cy - s.ringRy,
  w: s.ringRx * 2,
  h: s.ringRy * 2,
});

export const coneRect = (s: Speaker): Rect => ({
  x: s.cx - s.coneRx,
  y: s.cy - s.coneRy,
  w: s.coneRx * 2,
  h: s.coneRy * 2,
});

/**
 * Για τη μεμβράνη: background που δείχνει ακριβώς το ίδιο κομμάτι της φωτογραφίας,
 * ώστε όταν το "μεγαλώνουμε" να φαίνεται σαν να πάλλεται το πραγματικό ηχείο.
 */
export function coneBgVars(ds: Speaker, dArt: HeroArt, ms: Speaker, mArt: HeroArt): React.CSSProperties {
  const bg = (s: Speaker, a: HeroArt) => {
    const w = s.coneRx * 2;
    const h = s.coneRy * 2;
    return {
      size: `${((a.width / w) * 100).toFixed(2)}% ${((a.height / h) * 100).toFixed(2)}%`,
      pos: `${(((s.cx - s.coneRx) / (a.width - w)) * 100).toFixed(3)}% ${(((s.cy - s.coneRy) / (a.height - h)) * 100).toFixed(3)}%`,
    };
  };
  const d = bg(ds, dArt);
  const m = bg(ms, mArt);
  return { '--bs-d': d.size, '--bp-d': d.pos, '--bs-m': m.size, '--bp-m': m.pos } as React.CSSProperties;
}

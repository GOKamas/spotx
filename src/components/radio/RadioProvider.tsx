'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FALLBACK_ART, NOW_PLAYING_POLL_MS, NOW_PLAYING_URL, STREAM_URL } from './radioConfig';

export type RadioStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface Song {
  title: string;
  artist: string;
  album: string;
  art: string;
}

export interface HistoryItem {
  song: Song;
  playedAt: number; // unix seconds
}

export interface NowPlaying {
  song: Song;
  listeners: number;
  isLive: boolean;
  streamer: string;
  isOnline: boolean;
  history: HistoryItem[];
}

interface RadioContextValue {
  status: RadioStatus;
  isPlaying: boolean;
  /** true μόλις ο χρήστης πατήσει play μία φορά (για να εμφανιστεί η μπάρα κάτω) */
  hasStarted: boolean;
  volume: number;
  /** Αναλυτής συχνοτήτων για τον visualizer (μόνο desktop· αλλιώς null) */
  analyser: AnalyserNode | null;
  nowPlaying: NowPlaying;
  panelOpen: boolean;
  play: () => void;
  stop: () => void;
  toggle: () => void;
  setVolume: (v: number) => void;
  setPanelOpen: (open: boolean) => void;
}

const DEFAULT_SONG: Song = { title: 'SpotX Radio', artist: 'Live', album: '', art: FALLBACK_ART };

const DEFAULT_NOW_PLAYING: NowPlaying = {
  song: DEFAULT_SONG,
  listeners: 0,
  isLive: false,
  streamer: '',
  isOnline: true,
  history: [],
};

const RadioContext = createContext<RadioContextValue | null>(null);

// ---- AzuraCast API → δικά μας types ----
/* eslint-disable @typescript-eslint/no-explicit-any */
function toSong(raw: any): Song {
  return {
    title: raw?.title || 'Unknown title',
    artist: raw?.artist || 'Unknown artist',
    album: raw?.album || '',
    art: raw?.art || FALLBACK_ART,
  };
}

function parseNowPlaying(data: any): NowPlaying | null {
  if (!data?.now_playing?.song) return null;
  return {
    song: toSong(data.now_playing.song),
    listeners: data.listeners?.current ?? data.listeners?.total ?? 0,
    isLive: Boolean(data.live?.is_live),
    streamer: data.live?.streamer_name || '',
    isOnline: data.is_online !== false,
    history: Array.isArray(data.song_history)
      ? data.song_history.slice(0, 6).map((h: any) => ({ song: toSong(h.song), playedAt: h.played_at }))
      : [],
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const MAX_RETRIES = 3;

/**
 * Πραγματική ανάλυση ήχου μόνο σε desktop. Στο iPhone/iPad (και γενικά σε κινητά),
 * αν ο ήχος περάσει από Web Audio, σταματάει όταν κλειδώσει η οθόνη — δεν το ρισκάρουμε.
 */
function canAnalyseAudio(): boolean {
  if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return false;
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const touchOnly = window.matchMedia('(pointer: coarse)').matches;
  return !iOS && !touchOnly;
}

function readSavedVolume(): number {
  if (typeof window === 'undefined') return 0.8;
  try {
    const raw = localStorage.getItem('spotx_volume');
    const v = raw === null ? NaN : Number(raw);
    return v >= 0 && v <= 1 ? v : 0.8;
  } catch {
    return 0.8;
  }
}

export function RadioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantsPlayRef = useRef(false); // ο χρήστης θέλει να ακούει (για auto-retry)
  const retriesRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---- Web Audio (για τον visualizer) ----
  const corsModeRef = useRef<boolean | null>(null); // null = δεν έχει αποφασιστεί ακόμα
  const everPlayedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const volumeRef = useRef(readSavedVolume());
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const [status, setStatus] = useState<RadioStatus>('idle');
  const [hasStarted, setHasStarted] = useState(false);
  const [volume, setVolumeState] = useState(readSavedVolume);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying>(DEFAULT_NOW_PLAYING);
  const [panelOpen, setPanelOpen] = useState(false);

  // ---- Το audio element φτιάχνεται ΜΙΑ φορά και ζει όσο ζει το site ----
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;

    audio.volume = readSavedVolume();

    const onPlaying = () => {
      retriesRef.current = 0;
      everPlayedRef.current = true;
      setStatus('playing');

      // Πρώτη φορά που παίζει με CORS: συνδέουμε τον αναλυτή
      const ctx = ctxRef.current;
      if (corsModeRef.current && ctx && !gainRef.current) {
        try {
          const source = ctx.createMediaElementSource(audio);
          const node = ctx.createAnalyser();
          node.fftSize = 2048;
          node.smoothingTimeConstant = 0.72;
          const gain = ctx.createGain();
          gain.gain.value = volumeRef.current;
          source.connect(node); // ο visualizer "ακούει" πριν την ένταση
          source.connect(gain).connect(ctx.destination);
          audio.volume = 1; // από εδώ και πέρα την ένταση την κάνει το gain
          gainRef.current = gain;
          setAnalyser(node);
        } catch {
          /* αν αποτύχει, απλά δεν έχουμε πραγματικό visualizer */
        }
      }
    };
    const onWaiting = () => {
      if (wantsPlayRef.current) setStatus('loading');
    };
    const onError = () => {
      if (!wantsPlayRef.current) return;
      // Ο server δεν επέτρεψε CORS → ξαναπαίζουμε χωρίς ανάλυση ήχου (ο ήχος είναι πιο σημαντικός)
      if (corsModeRef.current && !everPlayedRef.current && !gainRef.current) {
        corsModeRef.current = false;
        audio.removeAttribute('crossorigin');
        audio.src = `${STREAM_URL}?t=${Date.now()}`;
        audio.play().catch(() => {});
        return;
      }
      if (retriesRef.current < MAX_RETRIES) {
        retriesRef.current += 1;
        setStatus('loading');
        retryTimerRef.current = setTimeout(() => {
          if (!wantsPlayRef.current) return;
          audio.src = `${STREAM_URL}?t=${Date.now()}`;
          audio.play().catch(() => {});
        }, 1500 * retriesRef.current);
      } else {
        wantsPlayRef.current = false;
        setStatus('error');
      }
    };
    // Αν κοπεί το stream (π.χ. αλλαγή δικτύου στο κινητό) ξαναπροσπαθούμε
    const onEnded = onError;

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    wantsPlayRef.current = true;
    retriesRef.current = 0;
    setHasStarted(true);
    setStatus('loading');

    if (corsModeRef.current === null) corsModeRef.current = canAnalyseAudio();
    if (corsModeRef.current) {
      audio.crossOrigin = 'anonymous';
      // Το AudioContext φτιάχνεται μέσα στο κλικ (αλλιώς ο browser το κρατάει "κοιμισμένο")
      if (!ctxRef.current) ctxRef.current = new AudioContext();
      ctxRef.current.resume().catch(() => {});
    }
    // cache-buster: σε live stream θέλουμε πάντα το "τώρα", όχι buffer από πριν
    audio.src = `${STREAM_URL}?t=${Date.now()}`;
    audio.play().catch((err) => {
      // NotAllowedError = ο browser μπλόκαρε το autoplay — περιμένουμε νέο κλικ
      if (err?.name === 'NotAllowedError') {
        wantsPlayRef.current = false;
        setStatus('idle');
      }
      // τα υπόλοιπα σφάλματα τα πιάνει ο 'error' listener (με retry)
    });
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    wantsPlayRef.current = false;
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    if (audio) {
      audio.pause();
      // Αδειάζουμε το src ώστε να κλείσει η σύνδεση με τον server
      audio.removeAttribute('src');
      audio.load();
    }
    ctxRef.current?.suspend().catch(() => {});
    setStatus('idle');
  }, []);

  const toggle = useCallback(() => {
    if (wantsPlayRef.current) stop();
    else play();
  }, [play, stop]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (gainRef.current) gainRef.current.gain.value = clamped;
    else if (audioRef.current) audioRef.current.volume = clamped;
    try {
      localStorage.setItem('spotx_volume', String(clamped));
    } catch {
      /* private mode */
    }
  }, []);

  // ---- "Τώρα παίζει" από το AzuraCast ----
  useEffect(() => {
    let cancelled = false;
    const fetchNowPlaying = async () => {
      // Όταν η καρτέλα είναι κρυμμένη και δεν παίζει τίποτα, δεν χρειάζεται
      if (document.hidden && !wantsPlayRef.current) return;
      try {
        const res = await fetch(NOW_PLAYING_URL, { cache: 'no-store' });
        if (!res.ok) return;
        const parsed = parseNowPlaying(await res.json());
        if (parsed && !cancelled) setNowPlaying(parsed);
      } catch {
        /* σιωπηλά — θα ξαναδοκιμάσει στο επόμενο interval */
      }
    };
    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, NOW_PLAYING_POLL_MS);
    const onVisible = () => {
      if (!document.hidden) fetchNowPlaying();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // ---- Lock screen / ακουστικά (Media Session API) ----
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const { song } = nowPlaying;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: song.album || 'SpotX Radio',
        artwork: [{ src: song.art, sizes: '512x512' }],
      });
    } catch {
      /* παλιοί browsers */
    }
  }, [nowPlaying]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', play);
    navigator.mediaSession.setActionHandler('pause', stop);
    navigator.mediaSession.setActionHandler('stop', stop);
    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('stop', null);
    };
  }, [play, stop]);

  const value = useMemo<RadioContextValue>(
    () => ({
      status,
      isPlaying: status === 'playing',
      hasStarted,
      volume,
      analyser,
      nowPlaying,
      panelOpen,
      play,
      stop,
      toggle,
      setVolume,
      setPanelOpen,
    }),
    [status, hasStarted, volume, analyser, nowPlaying, panelOpen, play, stop, toggle, setVolume],
  );

  return <RadioContext.Provider value={value}>{children}</RadioContext.Provider>;
}

export function useRadio() {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error('useRadio πρέπει να χρησιμοποιείται μέσα σε <RadioProvider>');
  return ctx;
}

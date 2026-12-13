'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import InstallGuide from './InstallGuide';

export type Platform = 'ios' | 'android' | 'desktop';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallContextValue {
  /** τρέχει ήδη ως εγκατεστημένο app */
  installed: boolean;
  platform: Platform;
  /** ο browser μάς δίνει "κανονικό" παράθυρο εγκατάστασης (Android/Chrome/Edge) */
  canPrompt: boolean;
  /** πάτησε "Κατέβασε το app": είτε ανοίγει το παράθυρο εγκατάστασης, είτε οδηγίες */
  install: () => void;
}

const InstallContext = createContext<InstallContextValue | null>(null);

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallProvider({ children }: { children: React.ReactNode }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<Platform>('desktop');
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    // Service worker (app) μόνο στο live site. Στον υπολογιστή (localhost) θα κρατούσε
    // παλιά αρχεία και το site θα φαινόταν "σπασμένο" — αν υπάρχει ήδη εκεί, τον καθαρίζουμε.
    if ('serviceWorker' in navigator) {
      const local = ['localhost', '127.0.0.1'].includes(location.hostname);
      if (process.env.NODE_ENV === 'production' && !local) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      } else {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          if (regs.length === 0) return;
          Promise.all(regs.map((r) => r.unregister()))
            .then(() => caches.keys())
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith('spotx-')).map((k) => caches.delete(k))))
            .then(() => location.reload());
        });
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- πληροφορίες που υπάρχουν μόνο στον browser
    setPlatform(detectPlatform());
    setInstalled(isStandalone());

    const onPrompt = (e: Event) => {
      e.preventDefault(); // το κρατάμε για όταν πατήσει το δικό μας κουμπί
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      setGuideOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      setDeferred(null); // κάθε prompt χρησιμοποιείται μία φορά
      if (outcome === 'accepted') setInstalled(true);
      return;
    }
    // iPhone ή browser χωρίς παράθυρο εγκατάστασης → οδηγίες
    setGuideOpen(true);
  }, [deferred]);

  const value = useMemo(
    () => ({ installed, platform, canPrompt: Boolean(deferred), install }),
    [installed, platform, deferred, install],
  );

  return (
    <InstallContext.Provider value={value}>
      {children}
      {guideOpen && <InstallGuide platform={platform} onClose={() => setGuideOpen(false)} />}
    </InstallContext.Provider>
  );
}

export function useInstall() {
  const ctx = useContext(InstallContext);
  if (!ctx) throw new Error('useInstall πρέπει να χρησιμοποιείται μέσα σε <InstallProvider>');
  return ctx;
}

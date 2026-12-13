'use client';
import { useEffect } from 'react';
import { CloseIcon } from '@/components/radio/icons';
import type { Platform } from './InstallProvider';
import styles from './Install.module.css';

/** Εικονίδιο "Κοινοποίηση" του iPhone (τετράγωνο με βελάκι) */
const ShareIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.inlineIcon}>
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 10H5v11h14V10h-3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export const STEPS: Record<Platform, { title: string; steps: React.ReactNode[] }> = {
  ios: {
    title: 'iPhone & iPad',
    steps: [
      <>
        Άνοιξε το <strong>spotx.me</strong> στο Safari (ή στο Chrome).
      </>,
      <>
        Πάτα το κουμπί <strong>Κοινοποίηση</strong> <ShareIcon /> — στο Safari είναι κάτω στη μέση (ή πάνω δεξιά στο
        iPad).
      </>,
      <>
        Κατέβα λίγο και πάτα <strong>«Προσθήκη στην οθόνη Αφετηρίας»</strong>.
      </>,
      <>
        Πάτα <strong>«Προσθήκη»</strong> πάνω δεξιά. Το SpotX εμφανίζεται στην οθόνη σου σαν κανονικό app! 🎉
      </>,
    ],
  },
  android: {
    title: 'Android',
    steps: [
      <>
        Άνοιξε το <strong>spotx.me</strong> στο Chrome.
      </>,
      <>
        Πάτα τις <strong>τρεις τελίτσες ⋮</strong> πάνω δεξιά.
      </>,
      <>
        Πάτα <strong>«Εγκατάσταση εφαρμογής»</strong> (ή «Προσθήκη στην αρχική οθόνη»).
      </>,
      <>
        Πάτα <strong>«Εγκατάσταση»</strong>. Έτοιμο! 🎉
      </>,
    ],
  },
  desktop: {
    title: 'Υπολογιστής',
    steps: [
      <>
        Άνοιξε το <strong>spotx.me</strong> σε <strong>Chrome</strong> ή <strong>Edge</strong>.
      </>,
      <>
        Πάτα το εικονίδιο <strong>εγκατάστασης ⊕</strong> στα δεξιά της γραμμής διευθύνσεων (ή μενού ⋮ →
        «Εγκατάσταση SpotX»).
      </>,
      <>
        Σε <strong>Safari (Mac)</strong>: μενού <strong>Αρχείο → Προσθήκη στο Dock</strong>.
      </>,
      <>Το SpotX ανοίγει σε δικό του παράθυρο, χωρίς καρτέλες. 🎉</>,
    ],
  },
};

export default function InstallGuide({ platform, onClose }: { platform: Platform; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const guide = STEPS[platform];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.guide} role="dialog" aria-label="Πώς κατεβάζω το app" onClick={(e) => e.stopPropagation()}>
        <header className={styles.guideHead}>
          <span>ΚΑΤΕΒΑΣΕ ΤΟ APP — {guide.title.toUpperCase()}</span>
          <button onClick={onClose} aria-label="Κλείσιμο">
            <CloseIcon />
          </button>
        </header>
        <ol className={styles.steps}>
          {guide.steps.map((s, i) => (
            <li key={i}>
              <span className={styles.stepNum}>{i + 1}</span>
              <p>{s}</p>
            </li>
          ))}
        </ol>
        {platform === 'ios' && <div className={styles.arrow} aria-hidden="true">⬇</div>}
      </div>
    </div>
  );
}

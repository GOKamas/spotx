'use client';
import { useEffect, useState } from 'react';
import styles from './CookieBanner.module.css';

const KEY = 'spotx_cookie_consent';

export default function CookieBanner({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      // διαβάζουμε localStorage μόνο μετά το mount (αλλιώς hydration mismatch)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      /* private mode: δεν δείχνουμε banner */
    }
  }, []);

  if (!visible) return null;

  const decide = (value: 'accepted' | 'declined') => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* */
    }
    setVisible(false);
  };

  return (
    <div className={styles.banner} role="dialog" aria-label="Cookies">
      <p>
        Χρησιμοποιούμε μόνο τα απαραίτητα για να δουλεύει το site — καθόλου διαφημιστικά cookies.{' '}
        <button className={styles.link} onClick={onOpenPrivacy}>
          Πολιτική απορρήτου
        </button>
      </p>
      <div className={styles.actions}>
        <button className={styles.accept} onClick={() => decide('accepted')}>
          ΟΚ
        </button>
        <button className={styles.decline} onClick={() => decide('declined')}>
          ΟΧΙ
        </button>
      </div>
    </div>
  );
}

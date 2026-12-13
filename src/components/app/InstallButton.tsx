'use client';
import { useInstall } from './InstallProvider';
import styles from './Install.module.css';

/**
 * Κουμπί "Κατέβασε το app". Αν το app είναι ήδη εγκατεστημένο,
 * δείχνει απλά ένα ✓ (ή τίποτα, με hideWhenInstalled).
 */
export default function InstallButton({
  variant = 'yellow',
  label = 'ΚΑΤΕΒΑΣΕ ΤΟ APP',
  hideWhenInstalled = false,
  className = '',
}: {
  variant?: 'yellow' | 'black' | 'big';
  label?: string;
  hideWhenInstalled?: boolean;
  className?: string;
}) {
  const { installed, install } = useInstall();

  if (installed) {
    return hideWhenInstalled ? null : <span className={`${styles.installed} ${className}`}>✓ ΤΟ APP ΕΙΝΑΙ ΕΓΚΑΤΕΣΤΗΜΕΝΟ</span>;
  }

  return (
    <button type="button" className={`${styles.btn} ${styles[variant]} ${className}`} onClick={install}>
      <span aria-hidden="true">📲</span> {label}
    </button>
  );
}

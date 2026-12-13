'use client';
import { useRadio } from './RadioProvider';
import { PlayIcon, PlaylistIcon, StopIcon } from './icons';
import styles from './RadioControls.module.css';

/**
 * Τα τρία μαύρα-κίτρινα κουμπιά του header (λίστα / stop / play).
 * Δουλεύουν σε κάθε σελίδα γιατί ο player ζει στο layout.
 */
export default function RadioControls({ className = '' }: { className?: string }) {
  const { status, play, stop, panelOpen, setPanelOpen } = useRadio();
  const active = status === 'playing' || status === 'loading';

  return (
    <div className={`${styles.controls} ${className}`} role="group" aria-label="Ραδιόφωνο">
      <button
        type="button"
        className={`${styles.btn} ${panelOpen ? styles.on : ''}`}
        onClick={() => setPanelOpen(!panelOpen)}
        aria-label="Τι παίζει τώρα"
        aria-expanded={panelOpen}
      >
        <PlaylistIcon />
      </button>
      <button
        type="button"
        className={`${styles.btn} ${!active ? styles.dim : ''}`}
        onClick={stop}
        aria-label="Stop"
        disabled={!active}
      >
        <StopIcon />
      </button>
      <button
        type="button"
        className={`${styles.btn} ${status === 'playing' ? styles.on : ''} ${status === 'loading' ? styles.blink : ''}`}
        onClick={play}
        aria-label={status === 'playing' ? 'Παίζει' : 'Play'}
        aria-pressed={status === 'playing'}
      >
        <PlayIcon />
      </button>
    </div>
  );
}

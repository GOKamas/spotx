'use client';
/* eslint-disable @next/next/no-img-element -- εξώφυλλα από τον AzuraCast server */
import { useRadio } from './RadioProvider';
import { FALLBACK_ART } from './radioConfig';
import { PlayIcon, PlaylistIcon, StopIcon, VolumeIcon } from './icons';
import styles from './NowPlayingBar.module.css';

/**
 * Η μαύρη μπάρα κάτω-κάτω. Εμφανίζεται μόλις ο χρήστης πατήσει play
 * και μένει σε όλες τις σελίδες — έτσι έχει πάντα τον έλεγχο,
 * ακόμα κι όταν έχει κάνει scroll ή παίζει Wordle.
 */
export default function NowPlayingBar() {
  const { status, hasStarted, toggle, nowPlaying, volume, setVolume, panelOpen, setPanelOpen } = useRadio();
  if (!hasStarted) return null;

  const { song } = nowPlaying;
  const active = status === 'playing' || status === 'loading';

  let label = 'LIVE';
  if (status === 'loading') label = 'ΣΥΝΔΕΣΗ…';
  if (status === 'error') label = 'ΔΕΝ ΣΥΝΔΕΘΗΚΕ';
  if (status === 'idle') label = 'ΣΕ ΠΑΥΣΗ';

  return (
    <div className={styles.bar} role="region" aria-label="Player">
      <button
        type="button"
        className={`${styles.playBtn} ${status === 'loading' ? styles.loading : ''}`}
        onClick={toggle}
        aria-label={active ? 'Stop' : 'Play'}
      >
        {active ? <StopIcon size={18} /> : <PlayIcon size={20} />}
      </button>

      <button type="button" className={styles.info} onClick={() => setPanelOpen(!panelOpen)}>
        <img src={song.art} alt="" className={`${styles.art} ${song.art === FALLBACK_ART ? styles.fallbackArt : ''}`} width={44} height={44} />
        <span className={styles.text}>
          <span className={`${styles.status} ${status === 'playing' ? styles.live : ''}`}>
            <span className={styles.dot} /> {label}
          </span>
          <span className={styles.title}>
            {song.artist} — {song.title}
          </span>
        </span>
      </button>

      <label className={styles.volume}>
        <span className={styles.srOnly}>Ένταση</span>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
          aria-label={volume > 0 ? 'Σίγαση' : 'Ήχος'}
        >
          <VolumeIcon muted={volume === 0} />
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          style={{ '--fill': `${volume * 100}%` } as React.CSSProperties}
        />
      </label>

      <button
        type="button"
        className={`${styles.iconBtn} ${styles.listBtn}`}
        onClick={() => setPanelOpen(!panelOpen)}
        aria-label="Τι παίζει τώρα"
      >
        <PlaylistIcon />
      </button>
    </div>
  );
}

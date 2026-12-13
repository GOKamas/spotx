'use client';
/* eslint-disable @next/next/no-img-element -- εξώφυλλα από τον AzuraCast server */
import { useEffect } from 'react';
import { useRadio } from './RadioProvider';
import { FALLBACK_ART } from './radioConfig';
import { CloseIcon, PlayIcon, StopIcon } from './icons';
import styles from './NowPlayingPanel.module.css';

/** Το πάνελ "Τώρα παίζει" που ανοίγει από το κουμπί-λίστα */
export default function NowPlayingPanel() {
  const { panelOpen, setPanelOpen, nowPlaying, status, toggle } = useRadio();

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanelOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen, setPanelOpen]);

  if (!panelOpen) return null;

  const { song, isLive, streamer, isOnline } = nowPlaying;
  const active = status === 'playing' || status === 'loading';

  return (
    <>
      <div className={styles.backdrop} onClick={() => setPanelOpen(false)} />
      <aside className={styles.panel} role="dialog" aria-label="Τώρα παίζει">
        <header className={styles.head}>
          <span className={styles.kicker}>
            {isOnline ? (isLive && streamer ? `ON AIR: ${streamer}` : 'ΤΩΡΑ ΠΑΙΖΕΙ') : 'OFFLINE'}
          </span>
          <button className={styles.close} onClick={() => setPanelOpen(false)} aria-label="Κλείσιμο">
            <CloseIcon />
          </button>
        </header>

        <div className={styles.current}>
          <img src={song.art} alt="" className={`${styles.bigArt} ${song.art === FALLBACK_ART ? styles.fallbackArt : ''}`} width={120} height={120} />
          <div className={styles.meta}>
            <p className={styles.songTitle}>{song.title}</p>
            <p className={styles.artist}>{song.artist}</p>
            <button className={styles.playBtn} onClick={toggle}>
              {active ? <StopIcon size={16} /> : <PlayIcon size={16} />}
              {active ? 'STOP' : 'PLAY LIVE'}
            </button>
          </div>
        </div>

      </aside>
    </>
  );
}

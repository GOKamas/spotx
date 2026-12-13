'use client';
import { getImageProps } from 'next/image';
import { useRadio } from '@/components/radio/RadioProvider';
import { PlayIcon, StopIcon } from '@/components/radio/icons';
import HeroInfo from './HeroInfo';
import Visualizer from './Visualizer';
import {
  DESKTOP_HERO,
  MOBILE_HERO,
  coneBgVars,
  coneRect,
  rectVars,
  ringRect,
} from './heroConfig';
import styles from './Hero.module.css';

// Art direction: άλλη εικόνα για desktop, άλλη για κινητό — και οι δύο μέσα από το next/image
const common = { alt: 'SpotX Radio — κορίτσι με ακουστικά ακούει κασετόφωνο', sizes: '100vw', quality: 85 };
const {
  props: { srcSet: desktopSrcSet },
} = getImageProps({ ...common, src: DESKTOP_HERO.src, width: DESKTOP_HERO.width, height: DESKTOP_HERO.height });
const {
  props: { srcSet: mobileSrcSet, ...imgProps },
} = getImageProps({
  ...common,
  src: MOBILE_HERO.src,
  width: MOBILE_HERO.width,
  height: MOBILE_HERO.height,
  loading: 'eager',
  fetchPriority: 'high',
});

export default function Hero() {
  const { status, toggle } = useRadio();
  const active = status === 'playing' || status === 'loading';

  let onAir = 'LIVE ΤΩΡΑ';
  if (status === 'loading') onAir = 'ΣΥΝΔΕΣΗ…';
  if (status === 'error') onAir = 'ΔΕΝ ΣΥΝΔΕΘΗΚΕ — ΔΟΚΙΜΑΣΕ ΞΑΝΑ';

  return (
    <section className={styles.hero} data-status={status}>
      <div className={styles.stage}>
        <picture>
          {/* χωρίς βελτιστοποίηση (localhost) το srcSet είναι κενό → δίνουμε το αρχείο απευθείας */}
          <source media="(min-width: 768px)" srcSet={desktopSrcSet || DESKTOP_HERO.src} />
          <source media="(max-width: 767px)" srcSet={mobileSrcSet || MOBILE_HERO.src} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- το alt έρχεται από το imgProps */}
          <img {...imgProps} className={styles.photo} />
        </picture>

        {/* Όλο το κασετόφωνο είναι κουμπί (πριν από τα εφέ, για το :hover + .fx) */}
        <button
          type="button"
          className={styles.boombox}
          style={rectVars(
            DESKTOP_HERO.boombox,
            DESKTOP_HERO,
            MOBILE_HERO.boombox,
            MOBILE_HERO,
          )}
          onClick={toggle}
          aria-label={active ? 'Σταμάτα το ραδιόφωνο' : 'Άκου SpotX Radio live'}
        />

        {/* ---- Εφέ πάνω στο κασετόφωνο ---- */}
        <div className={styles.fx} aria-hidden="true">
          {DESKTOP_HERO.speakers.map((ds, i) => {
            const ms = MOBILE_HERO.speakers[i];
            return (
              <div key={i}>
                <span
                  className={styles.cone}
                  style={{
                    ...rectVars(coneRect(ds), DESKTOP_HERO, coneRect(ms), MOBILE_HERO),
                    ...coneBgVars(ds, DESKTOP_HERO, ms, MOBILE_HERO),
                  }}
                />
                <span
                  className={styles.ring}
                  style={rectVars(ringRect(ds), DESKTOP_HERO, ringRect(ms), MOBILE_HERO)}
                />
              </div>
            );
          })}
          <Visualizer
            className={styles.viz}
            style={rectVars(DESKTOP_HERO.screen, DESKTOP_HERO, MOBILE_HERO.screen, MOBILE_HERO)}
          />
          {DESKTOP_HERO.reels.map((dr, i) => {
            const mr = MOBILE_HERO.reels[i];
            const toRect = (r: typeof dr) => ({ x: r.cx - r.r, y: r.cy - r.r, w: r.r * 2, h: r.r * 2 });
            return (
              <span
                key={i}
                className={styles.reel}
                style={rectVars(toRect(dr), DESKTOP_HERO, toRect(mr), MOBILE_HERO)}
              />
            );
          })}
        </div>

        {/* ---- Call to action ---- */}
        <div className={styles.cta}>
          <p className={styles.onAir}>
            <span className={styles.dot} />
            {onAir}
          </p>
          <button type="button" className={styles.playBtn} onClick={toggle}>
            <span className={styles.playIcon}>
              {active ? <StopIcon size={22} /> : <PlayIcon size={26} />}
            </span>
            <span className={styles.playLabel}>{active ? 'STOP' : 'PLAY LIVE'}</span>
          </button>
          <HeroInfo />
        </div>
      </div>
    </section>
  );
}

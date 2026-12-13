'use client';
/* eslint-disable @next/next/no-img-element -- εικονίδιο καιρού από το weatherapi */
import { useClock } from '@/lib/useClock';
import { useWeather } from '@/lib/useWeather';
import styles from './Hero.module.css';

/** Ημέρα, ημερομηνία, ώρα και καιρός κάτω από το PLAY (μόνο desktop) */
export default function HeroInfo() {
  const now = useClock();
  const weather = useWeather();
  if (!now) return <div className={styles.info} aria-hidden="true" />;

  return (
    <div className={styles.info}>
      <span className={styles.infoDay}>{now.toLocaleDateString('el-GR', { weekday: 'long' })}</span>
      <span className={styles.infoDate}>
        {now.toLocaleDateString('el-GR', { day: 'numeric', month: 'long' })}
        <span className={styles.infoSep}>·</span>
        {now.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
      </span>
      {weather && (
        <span className={styles.infoWeather}>
          {weather.icon && <img src={weather.icon} alt="" width={32} height={32} />}
          <strong>{weather.temp}°C</strong>
          <span>{weather.city}</span>
        </span>
      )}
    </div>
  );
}

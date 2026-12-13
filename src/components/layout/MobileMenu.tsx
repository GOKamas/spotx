'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useChat } from '@/components/chat/ChatProvider';
import { CloseIcon } from '@/components/radio/icons';
import InstallButton from '@/components/app/InstallButton';
import { useClock } from '@/lib/useClock';
import { useWeather } from '@/lib/useWeather';
import styles from './MobileMenu.module.css';

export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openChat } = useChat();
  const now = useClock();
  const weather = useWeather(open);

  // Κλείδωμα scroll + Escape
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div className={`${styles.menu} ${open ? styles.open : ''}`} aria-hidden={!open} inert={!open}>
      <button className={styles.close} onClick={onClose} aria-label="Κλείσιμο μενού">
        <CloseIcon size={28} />
      </button>

      <nav className={styles.links}>
        <Link href="/" onClick={onClose}>ΑΡΧΙΚΗ</Link>
        <button
          type="button"
          onClick={() => {
            onClose();
            openChat();
          }}
        >
          CHAT
        </button>
        <Link href="/quizzes" onClick={onClose}>QUIZ</Link>
        <Link href="/games" onClick={onClose}>GAMES</Link>
        <Link href="/#wtf" onClick={onClose}>WTF</Link>
      </nav>

      <div className={styles.app}>
        <InstallButton variant="yellow" hideWhenInstalled />
      </div>

      <div className={styles.info}>
        {open && now && (
          <p>
            <strong>{now.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}</strong>
            {now.toLocaleDateString('el-GR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        )}
        {weather && (
          <p>
            <strong>{weather.temp}°C</strong>
            {weather.city}
          </p>
        )}
      </div>
    </div>
  );
}

'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import RadioControls from '@/components/radio/RadioControls';
import { useChat } from '@/components/chat/ChatProvider';
import MobileMenu from './MobileMenu';
import styles from './Header.module.css';

export default function Header() {
  const pathname = usePathname();
  const { openChat } = useChat();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <RadioControls className={styles.controls} />

          <Link href="/" className={styles.logo} aria-label="SpotX — αρχική">
            <Image src="/xlogo.webp" alt="SpotX" width={325} height={170} priority className={styles.logoImg} />
          </Link>

          <nav className={styles.nav} aria-label="Κύριο μενού">
            <button type="button" className={styles.navLink} onClick={openChat}>
              CHAT
            </button>
            <Link href="/quizzes" className={`${styles.navLink} ${isActive('/quizzes') ? styles.active : ''}`}>
              QUIZ
            </Link>
            <Link href="/games" className={`${styles.navLink} ${isActive('/games') ? styles.active : ''}`}>
              GAMES
            </Link>
          </nav>

          <button
            type="button"
            className={styles.burger}
            onClick={() => setMenuOpen(true)}
            aria-label="Άνοιγμα μενού"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

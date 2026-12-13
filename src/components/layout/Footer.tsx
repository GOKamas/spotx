import Image from 'next/image';
import Link from 'next/link';
import InstallButton from '@/components/app/InstallButton';
import styles from './Footer.module.css';

const SOCIALS = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/SpotX.web',
    icon: (
      <path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.2h-2.6C11.7 2.2 10.6 4 10.6 6.4v2.1H8v3.3h2.6V22H14V11.8h2.6l.5-3.3z" fill="currentColor" />
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/spotx.web/',
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="17.4" cy="6.6" r="1.4" fill="currentColor" />
      </>
    ),
  },
  {
    label: 'Email',
    href: 'mailto:spotx.web@gmail.com',
    icon: (
      <>
        <rect x="2.5" y="5" width="19" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2.2" />
      </>
    ),
  },
];

export default function Footer({ onOpenModal }: { onOpenModal: (m: 'terms' | 'privacy') => void }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logoTile} aria-label="SpotX — αρχική">
            <Image src="/xlogo.webp" alt="SpotX" width={325} height={170} className={styles.logo} />
          </Link>
          <p className={styles.tagline}>UNDERGROUND COMMUNITY RADIO</p>
        </div>

        <nav className={styles.col} aria-label="Footer">
          <h3>ΕΞΕΡΕΥΝΗΣΕ</h3>
          <Link href="/#wtf">WTF facts</Link>
          <Link href="/quizzes">Quiz</Link>
          <Link href="/games">Games</Link>
          <Link href="/app">Το app</Link>
        </nav>

        <div className={styles.col}>
          <h3>ΑΚΟΛΟΥΘΗΣΕ ΜΑΣ</h3>
          <div className={styles.socials}>
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                title={s.label}
                className={styles.social}
                {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  {s.icon}
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className={styles.col}>
          <h3>ΤΟ APP</h3>
          <p className={styles.appText}>Το SpotX στην αρχική οθόνη του κινητού σου — ραδιόφωνο με ένα tap.</p>
          <InstallButton variant="yellow" />
        </div>
      </div>

      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} SPOTX</span>
        <span className={styles.legal}>
          <button onClick={() => onOpenModal('terms')}>Όροι χρήσης</button>
          <button onClick={() => onOpenModal('privacy')}>Απόρρητο</button>
        </span>
      </div>
    </footer>
  );
}

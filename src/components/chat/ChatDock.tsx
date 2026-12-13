'use client';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useRadio } from '@/components/radio/RadioProvider';
import { ChatIcon } from '@/components/radio/icons';
import { useChat } from './ChatProvider';
import styles from './ChatDock.module.css';

// Το Pusher και το emoji picker φορτώνουν μόνο όταν ανοίξει το chat
const ChatRoom = dynamic(() => import('./ChatRoom'), {
  ssr: false,
  loading: () => <div className={styles.loading}>Φορτώνει το chat…</div>,
});

/**
 * Chat σε στυλ Messenger: φούσκα κάτω δεξιά → παράθυρο που "κουμπώνει" στη γωνία.
 * Με το — μικραίνει αλλά μένει συνδεδεμένο (και μετράει αδιάβαστα),
 * με το ✕ αποσυνδέεται.
 */
export default function ChatDock() {
  const { windowState, mounted, unread, openChat } = useChat();
  const { hasStarted } = useRadio();
  const pathname = usePathname();
  const isOpen = windowState === 'open';
  // Μέσα σε παιχνίδι στο κινητό, η φούσκα θα έπεφτε πάνω στο ταμπλό — εκεί το chat ανοίγει από το μενού ☰
  const inGame = pathname.startsWith('/games/');

  return (
    <div className={`${styles.dock} ${hasStarted ? styles.aboveBar : ''}`}>
      {mounted && (
        <section
          className={`${styles.window} ${isOpen ? styles.windowOpen : ''}`}
          aria-label="Live chat"
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <ChatRoom visible={isOpen} />
        </section>
      )}

      {!isOpen && (
        <button
          type="button"
          className={`${styles.launcher} ${inGame ? styles.hideOnMobile : ''}`}
          onClick={openChat}
          aria-label="Άνοιγμα chat"
        >
          <ChatIcon size={26} />
          {unread > 0 && <span className={styles.badge}>{unread > 9 ? '9+' : unread}</span>}
        </button>
      )}
    </div>
  );
}

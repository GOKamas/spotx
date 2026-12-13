import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { GAMES } from '@/components/games/gamesList';
import styles from '@/components/layout/ListCards.module.css';

export const metadata: Metadata = pageMetadata('Games', 'Παίξε δωρεάν online παιχνίδια στο SpotX: Wordle στα ελληνικά, Ναρκαλιευτής, BRICK X, Βαλίτσες και Memory — με το ραδιόφωνο να παίζει από πίσω.', '/games');

export default function GamesPage() {
  return (
    <div className="page">
      <h1 className="pageTitle">GAMES</h1>
      <span className="pageKicker">ΔΙΑΛΕΞΕ ΚΑΙ ΠΑΙΞΕ — ΤΟ ΡΑΔΙΟ ΣΥΝΕΧΙΖΕΙ</span>

      <div className={styles.grid}>
        {GAMES.map((game) => (
          <Link key={game.slug} href={`/games/${game.slug}`} className={styles.card}>
            <div className={`${styles.media} ${styles.mediaWide}`}>
              <Image src={game.image} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" />
            </div>
            <div className={styles.body}>
              <h2>{game.title}</h2>
              <p>{game.description}</p>
              <span className={styles.cta}>ΠΑΙΞΕ ΤΩΡΑ →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

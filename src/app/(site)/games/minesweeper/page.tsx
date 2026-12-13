import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import MinesweeperGame from '@/components/games/minesweeper/MinesweeperGame';
import styles from '../GamePage.module.css';

export const metadata: Metadata = pageMetadata('Ναρκαλιευτής', 'Παίξε Ναρκαλιευτή (Minesweeper) online στο SpotX: 3 επίπεδα, ρεκόρ, και σημαίες με παρατεταμένο πάτημα στο κινητό.', '/games/minesweeper');

export default function MinesweeperPage() {
  return (
    <div className={`page ${styles.wrap} ${styles.wide}`}>
      <Link href="/games" className={styles.back}>
        ← ΟΛΑ ΤΑ GAMES
      </Link>
      <h1 className={styles.title}>ΝΑΡΚΑΛΙΕΥΤΗΣ</h1>
      <span className="pageKicker">ΒΡΕΣ ΤΙΣ ΝΑΡΚΕΣ ΧΩΡΙΣ ΝΑ ΣΚΑΣΕΙΣ</span>
      <MinesweeperGame />
    </div>
  );
}

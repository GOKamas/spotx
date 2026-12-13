import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import BrickXGame from '@/components/games/brickx/BrickXGame';
import styles from '../GamePage.module.css';

export const metadata: Metadata = pageMetadata('BRICK X', 'Retro arcade στο SpotX: σπάσε όλα τα τούβλα με τη μπάλα, μάζεψε power-ups και πέρνα τα 8 επίπεδα.', '/games/brickx');

export default function BrickXPage() {
  return (
    <div className={`page ${styles.wrap}`}>
      <Link href="/games" className={styles.back}>
        ← ΟΛΑ ΤΑ GAMES
      </Link>
      <h1 className={styles.title}>BRICK X</h1>
      <span className="pageKicker">ΣΠΑΣ&apos; ΤΑ ΟΛΑ — ΜΕ ΜΟΥΣΙΚΗ ΑΠΟ ΠΙΣΩ</span>
      <BrickXGame />
    </div>
  );
}

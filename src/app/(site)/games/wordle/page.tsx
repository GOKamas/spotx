import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import WordleGame from '@/components/games/wordle/WordleGame';
import styles from '../GamePage.module.css';

export const metadata: Metadata = pageMetadata('Wordle', 'Παίξε το ελληνικό Wordle του SpotX: μάντεψε τη μυστική 5γράμματη λέξη σε 6 προσπάθειες.', '/games/wordle');

export default function WordlePage() {
  return (
    <div className={`page ${styles.wrap}`}>
      <Link href="/games" className={styles.back}>
        ← ΟΛΑ ΤΑ GAMES
      </Link>
      <h1 className={styles.title}>WORDLE</h1>

      <details className={styles.help}>
        <summary>ΠΩΣ ΠΑΙΖΕΤΑΙ</summary>
        <p>
          Μάντεψε τη μυστική 5γράμματη λέξη σε 6 προσπάθειες. Γράψε μια λέξη (με το πληκτρολόγιο ή τα κουμπιά) και
          πάτα ENTER. Μετά από κάθε προσπάθεια τα γράμματα αλλάζουν χρώμα:
        </p>
        <ul>
          <li>
            <span className={`${styles.swatch} ${styles.correct}`}>Α</span> σωστό γράμμα, σωστή θέση
          </li>
          <li>
            <span className={`${styles.swatch} ${styles.present}`}>Β</span> υπάρχει στη λέξη, λάθος θέση
          </li>
          <li>
            <span className={`${styles.swatch} ${styles.absent}`}>Γ</span> δεν υπάρχει στη λέξη
          </li>
        </ul>
      </details>

      <WordleGame />
    </div>
  );
}

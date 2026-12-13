import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import SuitcasesGame from '@/components/games/suitcases/SuitcasesGame';
import styles from '../GamePage.module.css';

export const metadata: Metadata = pageMetadata('Βαλίτσες — Deal ή όχι;', 'Διάλεξε βαλίτσα, άνοιξε τις υπόλοιπες και απάντα στον Τραπεζίτη: DEAL ή NO DEAL; Παιχνίδι αγωνίας στο SpotX.', '/games/suitcases');

export default function SuitcasesPage() {
  return (
    <div className={`page ${styles.wrap} ${styles.wide}`}>
      <Link href="/games" className={styles.back}>
        ← ΟΛΑ ΤΑ GAMES
      </Link>
      <h1 className={styles.title}>ΒΑΛΙΤΣΕΣ</h1>
      <span className="pageKicker">DEAL Ή ΟΧΙ; — ΤΑ ΛΕΦΤΑ ΕΙΝΑΙ ΦΑΝΤΑΣΤΙΚΑ, Η ΑΓΩΝΙΑ ΑΛΗΘΙΝΗ</span>

      <details className={styles.help}>
        <summary>ΠΩΣ ΠΑΙΖΕΤΑΙ</summary>
        <p>
          Σε 22 βαλίτσες είναι κρυμμένα ποσά από 0,01 € έως 250.000 €. Διάλεξε μία — είναι δική σου και δεν την ανοίγεις.
          Μετά άνοιξε τις υπόλοιπες σε γύρους: κάθε ποσό που βγαίνει σβήνει από τον πίνακα. Στο τέλος κάθε γύρου ο
          Τραπεζίτης σου κάνει προσφορά για να σταματήσεις. <strong>DEAL</strong> = παίρνεις την προσφορά,{' '}
          <strong>NO DEAL</strong> = συνεχίζεις. Αν φτάσεις ως το τέλος, μπορείς να κρατήσεις ή να αλλάξεις τη βαλίτσα
          σου με την τελευταία.
        </p>
      </details>

      <SuitcasesGame />
    </div>
  );
}

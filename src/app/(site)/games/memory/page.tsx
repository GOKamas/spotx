import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import MemoryGame from '@/components/games/memory/MemoryGame';
import { safeFetch } from '@/sanity/lib/client';
import styles from '../GamePage.module.css';

export const metadata: Metadata = pageMetadata('Memory', 'Βρες τα 8 ζευγάρια καρτών στο memory game του SpotX. Πόσες κινήσεις θα χρειαστείς;', '/games/memory');

export const revalidate = 60;

const QUERY = `*[_type == "memoryGame"][0].cards[].asset->url`;

export default async function MemoryPage() {
  const urls = await safeFetch<string[] | null>(QUERY, {}, null);
  const imageUrls = (urls ?? []).filter(Boolean).map((u) => `${u}?w=240&h=240&fit=crop&auto=format`);

  return (
    <div className={`page ${styles.wrap}`}>
      <Link href="/games" className={styles.back}>
        ← ΟΛΑ ΤΑ GAMES
      </Link>
      <h1 className={styles.title}>MEMORY</h1>
      <span className="pageKicker">ΒΡΕΣ ΟΛΑ ΤΑ ΖΕΥΓΑΡΙΑ</span>

      {imageUrls.length === 8 ? (
        <MemoryGame imageUrls={imageUrls} />
      ) : (
        <p className={styles.empty}>Το παιχνίδι ετοιμάζεται — έλα ξανά σε λίγο!</p>
      )}
    </div>
  );
}

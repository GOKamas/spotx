'use client';
import Image from 'next/image';
import { useState } from 'react';
import styles from './WtfSection.module.css';

export interface WtfFact {
  _id: string;
  factText: string;
  category?: string;
  imageUrl?: string | null;
}

const CATEGORY_LABEL: Record<string, string> = {
  music: 'ΜΟΥΣΙΚΗ',
  cinema: 'ΣΙΝΕΜΑ',
  history: 'ΙΣΤΟΡΙΑ',
  trivia: 'TRIVIA',
};

const PER_PAGE = 6; // στο κινητό το CSS δείχνει μόνο τις 3 πρώτες

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function WtfSection({ facts }: { facts: WtfFact[] }) {
  // Η πρώτη σειρά έρχεται ήδη ανακατεμένη από τον server (σταθερή για το hydration)
  const [order, setOrder] = useState(facts);
  const [round, setRound] = useState(0);

  if (facts.length === 0) return null;

  const visible = order.slice(0, PER_PAGE);

  const reshuffle = () => {
    // Όσες φαίνονταν πάνε στο τέλος της "τράπουλας" → βλέπεις πάντα καινούργιες,
    // και όταν τελειώσουν όλες ξαναρχίζει ο κύκλος
    const shownCount = window.matchMedia('(max-width: 640px)').matches ? 3 : PER_PAGE;
    setOrder((prev) => [...prev.slice(shownCount), ...shuffle(prev.slice(0, shownCount))]);
    setRound((r) => r + 1);
    document.getElementById('wtf')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="wtf" className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 className={styles.title}>
            WTF<span>?!</span>
          </h2>
          <p className={styles.sub}>Πράγματα που δεν ήξερες ότι ήθελες να ξέρεις.</p>
        </header>

        <div className={styles.grid} key={round}>
          {visible.map((fact, i) => (
            <article key={fact._id} className={styles.card} style={{ '--i': i } as React.CSSProperties}>
              {fact.imageUrl && (
                <div className={styles.media}>
                  <Image
                    src={fact.imageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              )}
              <div className={styles.body}>
                <span className={styles.tag}>{CATEGORY_LABEL[fact.category ?? ''] ?? 'WTF'}</span>
                <p className={styles.text}>{fact.factText}</p>
              </div>
            </article>
          ))}
        </div>

        {facts.length > 3 && (
          <div className={styles.more}>
            <button type="button" className={styles.moreBtn} onClick={reshuffle}>
              ΚΙ ΑΛΛΟ WTF ↻
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

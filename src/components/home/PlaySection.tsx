import Image from 'next/image';
import Link from 'next/link';
import { GAMES } from '@/components/games/gamesList';
import styles from './PlaySection.module.css';

export interface FeaturedQuiz {
  title: string;
  slug: string;
  imageUrl?: string | null;
  questionCount?: number;
}

/** "ΠΑΙΞΕ": το quiz της εβδομάδας αριστερά, τα games σε στήλη δεξιά */
export default function PlaySection({ quiz }: { quiz: FeaturedQuiz | null }) {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <h2 className={styles.title}>ΠΑΙΞΕ</h2>

        <div className={styles.layout}>
          {/* ---- Quiz της εβδομάδας ---- */}
          <div className={styles.quizCol}>
            <div className={styles.colHead}>
              <h3>QUIZ ΤΗΣ ΕΒΔΟΜΑΔΑΣ</h3>
              <Link href="/quizzes">ΟΛΑ ΤΑ QUIZ →</Link>
            </div>
            {quiz ? (
              <Link href={`/quizzes/${quiz.slug}`} className={styles.quiz}>
                <div className={styles.quizMedia}>
                  {quiz.imageUrl ? (
                    <Image src={quiz.imageUrl} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
                  ) : (
                    <span className={styles.fallback}>?</span>
                  )}
                </div>
                <div className={styles.quizBody}>
                  <h4>{quiz.title}</h4>
                  {quiz.questionCount ? <p>{quiz.questionCount} ερωτήσεις</p> : null}
                  <span className={styles.cta}>ΠΑΙΞΕ ΤΩΡΑ →</span>
                </div>
              </Link>
            ) : (
              <p className={styles.empty}>Σύντομα νέο quiz!</p>
            )}
          </div>

          {/* ---- Games: ένα κάτω από το άλλο, χωράνε όσα προσθέσουμε ---- */}
          <div className={styles.gamesCol}>
            <div className={styles.colHead}>
              <h3>GAMES</h3>
              <Link href="/games">ΟΛΑ →</Link>
            </div>
            <ul className={styles.games}>
              {GAMES.map((g) => (
                <li key={g.slug}>
                  <Link href={`/games/${g.slug}`} className={styles.game}>
                    <span className={styles.gameThumb}>
                      <Image src={g.image} alt="" fill sizes="140px" />
                    </span>
                    <span className={styles.gameText}>
                      <strong>{g.title}</strong>
                      <span>{g.description}</span>
                    </span>
                    <span className={styles.arrow} aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Image from 'next/image';
import Link from 'next/link';
import { safeFetch } from '@/sanity/lib/client';
import styles from '@/components/layout/ListCards.module.css';

export const metadata: Metadata = pageMetadata('Quiz', 'Όλα τα quiz του SpotX για μουσική, σινεμά και τα πάντα — δοκίμασε τις γνώσεις σου και δες το σκορ σου.', '/quizzes');

export const revalidate = 60;

interface QuizListItem {
  title: string;
  slug: string;
  imageUrl?: string | null;
  questionCount?: number;
}

const QUERY = `*[_type == "quiz" && defined(slug.current)] | order(_createdAt desc){
  title,
  "slug": slug.current,
  "imageUrl": featuredImage.asset->url + "?w=800&h=500&fit=crop&auto=format",
  "questionCount": count(questions)
}`;

export default async function QuizzesPage() {
  const quizzes = await safeFetch<QuizListItem[]>(QUERY, {}, []);

  return (
    <div className="page">
      <h1 className="pageTitle">QUIZ</h1>
      <span className="pageKicker">ΔΟΚΙΜΑΣΕ ΤΙΣ ΓΝΩΣΕΙΣ ΣΟΥ</span>

      {quizzes.length === 0 ? (
        <p className={styles.empty}>Δεν υπάρχουν ακόμα quiz.</p>
      ) : (
        <div className={styles.grid}>
          {quizzes.map((quiz) => (
            <Link key={quiz.slug} href={`/quizzes/${quiz.slug}`} className={styles.card}>
              <div className={styles.media}>
                {quiz.imageUrl ? (
                  <Image src={quiz.imageUrl} alt="" fill sizes="(max-width: 700px) 100vw, 33vw" />
                ) : (
                  <span className={styles.fallback}>?</span>
                )}
              </div>
              <div className={styles.body}>
                <h2>{quiz.title}</h2>
                {quiz.questionCount ? <p>{quiz.questionCount} ερωτήσεις</p> : null}
                <span className={styles.cta}>ΠΑΙΞΕ ΤΩΡΑ →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

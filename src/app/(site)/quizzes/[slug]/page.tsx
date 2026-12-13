import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import QuizPlayer from '@/components/quiz/QuizPlayer';
import { pageMetadata } from '@/lib/seo';
import type { Quiz } from '@/components/quiz/types';
import { client, safeFetch } from '@/sanity/lib/client';
import styles from './QuizPage.module.css';

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

const QUERY = `*[_type == "quiz" && slug.current == $slug][0]{
  title,
  "imageUrl": featuredImage.asset->url + "?w=1200&h=630&fit=crop&auto=format",
  questions[]{ questionText, questionImage, answers[]{ text, isCorrect } },
  results[]{ minScore, maxScore, title, text }
}`;

// cache: ένα fetch για metadata + σελίδα
const getQuiz = cache((slug: string) =>
  safeFetch<(Quiz & { imageUrl?: string | null }) | null>(QUERY, { slug }, null),
);

// Τα quiz προ-χτίζονται στο build· νέα quiz χτίζονται την πρώτη φορά που ζητηθούν
export async function generateStaticParams() {
  try {
    const slugs = await client.fetch<string[]>(`*[_type == "quiz" && defined(slug.current)].slug.current`);
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const quiz = await getQuiz(slug);
  if (!quiz) return {};
  return pageMetadata(
    `${quiz.title} — Quiz`,
    `Δοκίμασε το quiz "${quiz.title}" στο SpotX — ${quiz.questions?.length ?? 0} ερωτήσεις. Πόσες θα βρεις;`,
    `/quizzes/${slug}`,
  );
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const quiz = await getQuiz(slug);
  if (!quiz) notFound();

  return (
    <div className={`page ${styles.wrap}`}>
      <Link href="/quizzes" className={styles.back}>
        ← ΟΛΑ ΤΑ QUIZ
      </Link>
      <h1 className={styles.title}>{quiz.title}</h1>
      <QuizPlayer quiz={quiz} />
    </div>
  );
}

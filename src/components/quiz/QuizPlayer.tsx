'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { urlFor } from '@/sanity/lib/image';
import type { Quiz } from './types';
import styles from './QuizPlayer.module.css';

const REVEAL_MS = 900; // πόση ώρα φαίνεται το σωστό/λάθος πριν την επόμενη ερώτηση

export default function QuizPlayer({ quiz }: { quiz: Quiz }) {
  const questions = quiz.questions?.filter((q) => q?.answers?.length) ?? [];
  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const restart = () => {
    setIndex(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  };

  if (total === 0) {
    return <p className={styles.empty}>Αυτό το quiz δεν έχει ακόμα ερωτήσεις.</p>;
  }

  // ---- Αποτελέσματα ----
  if (finished) {
    const result = quiz.results?.find(
      (r) => score >= (r.minScore ?? 0) && score <= (r.maxScore ?? Number.MAX_SAFE_INTEGER),
    ) ?? { title: 'Τέλος!', text: 'Ελπίζουμε να διασκέδασες!' };

    return (
      <div className={styles.result}>
        <span className={styles.kicker}>ΤΟ ΣΚΟΡ ΣΟΥ</span>
        <p className={styles.score}>
          {score}
          <span>/{total}</span>
        </p>
        <h2 className={styles.resultTitle}>{result.title}</h2>
        {result.text && <p className={styles.resultText}>{result.text}</p>}
        <div className={styles.resultActions}>
          <button className={styles.primary} onClick={restart}>
            ΠΑΙΞΕ ΞΑΝΑ
          </button>
          <Link href="/quizzes" className={styles.secondary}>
            ΑΛΛΑ QUIZ
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const answers = q.answers ?? [];

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (answers[i]?.isCorrect) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      if (index + 1 < total) setIndex(index + 1);
      else setFinished(true);
    }, REVEAL_MS);
  };

  return (
    <div className={styles.player}>
      <div className={styles.progress} aria-hidden="true">
        <span style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <span className={styles.kicker}>
        ΕΡΩΤΗΣΗ {index + 1} / {total}
      </span>

      {q.questionImage && (
        <div className={styles.qImage}>
          <Image
            src={urlFor(q.questionImage).width(900).auto('format').url()}
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, 700px"
          />
        </div>
      )}

      <h2 className={styles.question}>{q.questionText}</h2>

      <div className={styles.answers}>
        {answers.map((a, i) => {
          let state = '';
          if (picked !== null) {
            if (a.isCorrect) state = styles.correct;
            else if (i === picked) state = styles.wrong;
            else state = styles.faded;
          }
          return (
            <button
              key={i}
              className={`${styles.answer} ${state}`}
              onClick={() => choose(i)}
              disabled={picked !== null}
            >
              <span className={styles.letter}>{String.fromCharCode(65 + i)}</span>
              {a.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

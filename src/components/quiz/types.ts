import type { SanityImageSource } from '@sanity/image-url';

export interface QuizAnswer {
  text?: string;
  isCorrect?: boolean;
}

export interface QuizQuestion {
  questionText?: string;
  questionImage?: SanityImageSource;
  answers?: QuizAnswer[];
}

export interface QuizResult {
  minScore?: number;
  maxScore?: number;
  title?: string;
  text?: string;
}

export interface Quiz {
  title?: string;
  questions?: QuizQuestion[];
  results?: QuizResult[];
}

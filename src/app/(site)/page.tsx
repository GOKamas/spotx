import type { Metadata } from 'next';
import Hero from '@/components/hero/Hero';
import WtfSection, { type WtfFact } from '@/components/home/WtfSection';
import PlaySection, { type FeaturedQuiz } from '@/components/home/PlaySection';
import { safeFetch } from '@/sanity/lib/client';
import { SITE_URL, pageMetadata } from '@/lib/seo';
import { weeklyPick } from '@/lib/weeklyPick';

const HOME_DESCRIPTION =
  'Underground community radio: άκου live, μπες στο chat, παίξε quiz και games (Wordle, Ναρκαλιευτής, BRICK X, Βαλίτσες) και διάβασε απίστευτα WTF facts.';

export const metadata: Metadata = {
  ...pageMetadata('SPOTX | Underground Community Radio', HOME_DESCRIPTION, '/'),
  title: { absolute: 'SPOTX | Underground Community Radio' },
  openGraph: {
    title: 'SPOTX | Underground Community Radio',
    description: HOME_DESCRIPTION,
    url: '/',
    siteName: 'SPOTX',
    locale: 'el_GR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'SPOTX | Underground Community Radio', description: HOME_DESCRIPTION },
};

// Δομημένα δεδομένα: βοηθούν Google & AI (ChatGPT, Perplexity κ.λπ.) να καταλάβουν τι είναι το site
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'SpotX',
      alternateName: 'SPOTX',
      url: SITE_URL,
      inLanguage: 'el',
      description: HOME_DESCRIPTION,
      publisher: { '@id': `${SITE_URL}/#org` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#org`,
      name: 'SpotX',
      url: SITE_URL,
      logo: `${SITE_URL}/xlogo.webp`,
      slogan: 'Underground community radio',
      email: 'spotx.web@gmail.com',
      sameAs: ['https://www.facebook.com/SpotX.web', 'https://www.instagram.com/spotx.web/'],
    },
  ],
};

// Ανανέωση περιεχομένου από το Sanity κάθε 60''
export const revalidate = 60;

const FACTS_QUERY = `*[_type == "funFact" && defined(factText)]{
  _id,
  factText,
  category,
  "imageUrl": image.asset->url + "?w=720&auto=format"
}`;

// Όλα τα quiz (ελαφριά πεδία) — το "της εβδομάδας" το διαλέγουμε εδώ
const QUIZ_QUERY = `*[_type == "quiz" && defined(slug.current) && count(questions) > 0]{
  _id,
  title,
  "slug": slug.current,
  "imageUrl": featuredImage.asset->url + "?w=900&h=560&fit=crop&auto=format",
  "questionCount": count(questions)
}`;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default async function HomePage() {
  const [facts, quizzes] = await Promise.all([
    safeFetch<WtfFact[]>(FACTS_QUERY, {}, []),
    safeFetch<(FeaturedQuiz & { _id: string })[]>(QUIZ_QUERY, {}, []),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <Hero />
      <WtfSection facts={shuffle(facts)} />
      <PlaySection quiz={weeklyPick(quizzes)} />
    </>
  );
}

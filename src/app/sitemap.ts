import type { MetadataRoute } from 'next';
import { safeFetch } from '@/sanity/lib/client';
import { GAMES } from '@/components/games/gamesList';
import { SITE_URL } from '@/lib/seo';

const BASE = SITE_URL;

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const quizzes = await safeFetch<{ slug: string; _updatedAt: string }[]>(
    `*[_type == "quiz" && defined(slug.current)]{ "slug": slug.current, _updatedAt }`,
    {},
    [],
  );

  return [
    { url: BASE, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE}/quizzes`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/games`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/app`, changeFrequency: 'yearly', priority: 0.5 },
    ...GAMES.map((g) => ({
      url: `${BASE}/games/${g.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...quizzes.map((q) => ({
      url: `${BASE}/quizzes/${q.slug}`,
      lastModified: new Date(q._updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}

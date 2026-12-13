import { pageCard } from '@/lib/og';
import { safeFetch } from '@/sanity/lib/client';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'SpotX Quiz';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const quiz = await safeFetch<{ title?: string; image?: string | null; count?: number } | null>(
    `*[_type == "quiz" && slug.current == $slug][0]{
      title,
      // fm=png: οι κάρτες δεν δέχονται webp
      "image": featuredImage.asset->url + "?w=1120&h=630&fit=crop&fm=png",
      "count": count(questions)
    }`,
    { slug },
    null,
  );
  return pageCard({
    kicker: 'QUIZ',
    title: quiz?.title ?? 'QUIZ',
    subtitle: quiz?.count ? `${quiz.count} ερωτήσεις — πόσες θα βρεις;` : 'Πόσες θα βρεις;',
    image: quiz?.image,
  });
}

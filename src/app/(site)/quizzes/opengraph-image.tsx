import { pageCard } from '@/lib/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'SpotX Quiz';

export default function Image() {
  return pageCard({ kicker: 'QUIZ', title: 'ΠΟΣΟ ΞΕΡΕΙΣ;', subtitle: 'Όλα τα quiz του SpotX — δοκίμασε τις γνώσεις σου.' });
}

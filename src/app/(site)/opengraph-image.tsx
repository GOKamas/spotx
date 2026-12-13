import { heroCard } from '@/lib/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'SpotX — Underground Community Radio';

export default function Image() {
  return heroCard();
}

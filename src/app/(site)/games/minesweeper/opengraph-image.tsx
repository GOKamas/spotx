import { gameCard } from '@/lib/ogGame';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'SpotX Games';

export default function Image() {
  return gameCard('minesweeper');
}

import { pageCard } from '@/lib/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'SpotX Games';

export default function Image() {
  return pageCard({
    kicker: 'GAMES',
    title: 'ΠΑΙΞΕ ΤΩΡΑ',
    subtitle: 'Wordle, Ναρκαλιευτής, BRICK X, Βαλίτσες, Memory — και το ραδιόφωνο συνεχίζει!',
    image: '/games/brickx-cover.webp',
  });
}

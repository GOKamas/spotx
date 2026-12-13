import { GAMES } from '@/components/games/gamesList';
import { pageCard } from './og';

/** Κάρτα για τη σελίδα ενός game: τίτλος, περιγραφή και το εξώφυλλό του */
export function gameCard(slug: string) {
  const game = GAMES.find((g) => g.slug === slug);
  return pageCard({
    kicker: 'GAMES',
    title: game?.title ?? 'GAMES',
    subtitle: game?.description,
    image: game?.image,
  });
}

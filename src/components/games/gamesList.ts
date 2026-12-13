// Η λίστα με τα παιχνίδια — πρόσθεσε εδώ κάθε νέο παιχνίδι
export interface GameInfo {
  slug: string;
  title: string;
  description: string;
  image: string;
}

export const GAMES: GameInfo[] = [
  {
    slug: 'wordle',
    title: 'WORDLE',
    description: 'Μάντεψε τη μυστική 5γράμματη λέξη σε 6 προσπάθειες.',
    image: '/games/wordle-cover.webp',
  },
  {
    slug: 'memory',
    title: 'MEMORY',
    description: 'Βρες τα 8 ζευγάρια καρτών στο 4x4 ταμπλό.',
    image: '/games/memory-cover.webp',
  },
  {
    slug: 'minesweeper',
    title: 'ΝΑΡΚΑΛΙΕΥΤΗΣ',
    description: 'Καθάρισε το ναρκοπέδιο χωρίς να πατήσεις νάρκη. 3 επίπεδα και ρεκόρ.',
    image: '/games/minesweeper-cover.webp',
  },
  {
    slug: 'suitcases',
    title: 'ΒΑΛΙΤΣΕΣ',
    description: 'Διάλεξε βαλίτσα, άνοιξε τις άλλες και απάντα στον Τραπεζίτη: DEAL ή NO DEAL;',
    image: '/games/suitcases-cover.webp',
  },
  {
    slug: 'brickx',
    title: 'BRICK X',
    description: 'Retro arcade: σπάσε όλα τα τούβλα με τη μπάλα. 8 επίπεδα και power-ups.',
    image: '/games/brickx-cover.webp',
  },
];

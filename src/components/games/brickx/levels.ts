/**
 * Τα επίπεδα του BRICK X. Κάθε γραμμή έχει ΑΚΡΙΒΩΣ 11 χαρακτήρες:
 *   .  κενό
 *   r o y g c p w  χρωματιστά τούβλα (1 χτύπημα)
 *   s  ασημένιο (2 χτυπήματα)
 *   G  χρυσό (δεν σπάει)
 * Για νέο επίπεδο, απλά πρόσθεσε έναν πίνακα εδώ.
 */
export const LEVELS: { name: string; rows: string[] }[] = [
  {
    name: 'ΖΕΣΤΑΜΑ',
    rows: ['rrrrrrrrrrr', 'ooooooooooo', 'yyyyyyyyyyy', 'ggggggggggg', 'ccccccccccc', 'ppppppppppp'],
  },
  {
    name: 'ΠΥΡΑΜΙΔΑ',
    rows: [
      '.....y.....',
      '....yyy....',
      '...yrrry...',
      '..yrooory..',
      '.yroogoory.',
      'yroogggoory',
      'sssssssssss',
    ],
  },
  {
    name: 'X MARKS THE SPOT',
    rows: [
      'r.........r',
      '.r.......r.',
      '..r.....r..',
      '...r...r...',
      '....r.r....',
      '.....y.....',
      '....w.w....',
      '...w...w...',
      '..w.....w..',
      '.w.......w.',
      'w.........w',
      '..sssssss..',
    ],
  },
  {
    name: 'ΣΚΑΚΙΕΡΑ',
    rows: ['s.s.s.s.s.s', '.y.y.y.y.y.', 's.s.s.s.s.s', '.o.o.o.o.o.', 's.s.s.s.s.s', '.r.r.r.r.r.', 'ccccccccccc'],
  },
  {
    name: 'ΚΑΣΕΤΟΦΩΝΟ',
    rows: [
      '..sssssss..',
      '.s.......s.',
      'wwwwwwwwwww',
      'wgggggggggw',
      'wwwwwwwwwww',
      'wrr.www.rrw',
      'wr.rwcwr.rw',
      'wrr.www.rrw',
      'wwwwwwwwwww',
    ],
  },
  {
    name: 'ΧΡΥΣΟΘΗΡΕΣ',
    rows: ['yyyyyyyyyyy', 'G.G.G.G.G.G', 'ooooooooooo', '.G.G.G.G.G.', 'rrrrrrrrrrr', 'G.G.G.G.G.G', 'ppppppppppp'],
  },
  {
    name: 'LOVE SONG',
    rows: [
      '..rr...rr..',
      '.rppr.rppr.',
      'rpppppppppr',
      'rpppppppppr',
      '.rpppppppr.',
      '..rpppppr..',
      '...rpppr...',
      '....rpr....',
      '.....r.....',
    ],
  },
  {
    name: 'ΤΟ ΚΑΣΤΡΟ',
    rows: [
      'GsssssssssG',
      'Gs.......sG',
      'Gs.yyyyy.sG',
      'Gs.y...y.sG',
      'Gs.y.c.y.sG',
      'Gs.y...y.sG',
      'Gs.yyyyy.sG',
      'Gs.......sG',
      'GsssssssssG',
    ],
  },
];

import type { MetadataRoute } from 'next';

/** Το "ταυτότητα" του app: όνομα, εικονίδια, χρώματα (PWA) */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'SpotX — Underground Community Radio',
    short_name: 'SpotX',
    description:
      'Underground community radio: άκου live, μπες στο chat, παίξε quiz και games και διάβασε απίστευτα WTF facts.',
    lang: 'el',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#d50e11',
    theme_color: '#d50e11',
    categories: ['music', 'entertainment', 'games'],
    icons: [
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/maskable-512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    // Παρατεταμένο πάτημα στο εικονίδιο → γρήγορες συντομεύσεις
    shortcuts: [
      { name: 'Games', url: '/games', icons: [{ src: '/pwa-icon/192', sizes: '192x192' }] },
      { name: 'Quiz', url: '/quizzes', icons: [{ src: '/pwa-icon/192', sizes: '192x192' }] },
    ],
  };
}

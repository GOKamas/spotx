import type { Metadata, Viewport } from 'next';
// Fonts self-hosted (χωρίς κλήσεις στο Google — καλύτερο για GDPR και ταχύτητα)
import '@fontsource-variable/inter';
import '@fontsource-variable/roboto-condensed';
import './globals.css';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'SPOTX | Underground Community Radio',
    template: '%s | SPOTX',
  },
  description:
    'Underground community radio: άκου live, μπες στο chat, παίξε quiz και games και διάβασε απίστευτα WTF facts.',
  applicationName: 'SPOTX',
  openGraph: { siteName: 'SPOTX', locale: 'el_GR', type: 'website' },
  twitter: { card: 'summary_large_image' },
  // Όταν το προσθέτεις στην οθόνη Αφετηρίας του iPhone
  appleWebApp: { capable: true, title: 'SpotX', statusBarStyle: 'black' },
};

export const viewport: Viewport = {
  themeColor: '#d50e11',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}

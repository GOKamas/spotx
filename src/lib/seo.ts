import type { Metadata } from 'next';

export const SITE_NAME = 'SPOTX';
// Η κανονική διεύθυνση του site (χωρίς www — το www ανακατευθύνει εδώ από το Vercel) — από εδώ τη διαβάζουν όλα τα υπόλοιπα
export const SITE_URL = 'https://spotx.me';

/**
 * Metadata για μια σελίδα: τίτλος + περιγραφή για Google, και ίδια κάρτα
 * για Facebook/Messenger/Viber/WhatsApp/X. Η εικόνα της κάρτας έρχεται
 * από το opengraph-image.tsx του φακέλου της σελίδας.
 */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: 'el_GR',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE_NAME}`, description },
  };
}

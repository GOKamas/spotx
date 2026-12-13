/**
 * Εικόνες "κάρτας" (Open Graph) 1200×630 — αυτό που βλέπεις όταν στέλνεις
 * link σε Messenger, Viber, WhatsApp, Facebook, X κ.λπ.
 *
 * Φτιάχνονται αυτόματα από τις εικόνες του site (hero, logo, εξώφυλλα games),
 * οπότε αν αλλάξεις εικόνα, αλλάζει και η κάρτα στο επόμενο deploy.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { loadPng } from './imageData';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

const RED = '#d50e11';
const YELLOW = '#ffd400';
const BLACK = '#0b0b0b';

const fontFile = (name: string) => readFile(join(process.cwd(), 'src/assets/fonts', name));

async function fonts() {
  // Roboto Condensed (λατινικά + ελληνικά σε ένα αρχείο), για να μη χρειάζεται τίποτα από το internet
  const [bold, black] = await Promise.all([fontFile('roboto-condensed-700.ttf'), fontFile('roboto-condensed-900.ttf')]);
  return [
    { name: 'RC', data: black, weight: 900 as const, style: 'normal' as const },
    { name: 'RC', data: bold, weight: 700 as const, style: 'normal' as const },
  ];
}

/** Η κάρτα της αρχικής: η φωτογραφία του hero + λογότυπο + τι είναι το site */
export async function heroCard() {
  // Αν κάποια εικόνα αποτύχει, η κάρτα βγαίνει χωρίς αυτήν (αντί να σταματήσει όλο το build)
  const [photo, logo, f] = await Promise.all([
    loadPng('/desktophero.webp').catch(() => null),
    loadPng('/xlogo.webp').catch(() => null),
    fonts(),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'RC', background: RED }}>
        {/* Η φωτογραφία πάει δεξιά· το κόκκινό της "δένει" με το φόντο, οπότε δεν φαίνεται ένωση */}
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={photo.uri} width={1050} height={630} style={{ position: 'absolute', left: 300, top: 0, objectFit: 'cover' }} />
        )}
        <div
          style={{
            position: 'absolute',
            left: 56,
            top: 48,
            width: 400,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img src={logo.uri} height={120} width={(120 * logo.width) / logo.height} style={{ alignSelf: 'flex-start' }} />
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              background: BLACK,
              color: YELLOW,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 3,
              padding: '8px 16px',
            }}
          >
            <div style={{ width: 16, height: 16, borderRadius: 8, background: '#ff2a2a', marginRight: 12 }} />
            ON AIR
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', color: '#fff', fontSize: 66, fontWeight: 900, lineHeight: 0.95 }}>
            <span>UNDERGROUND</span>
            <span>COMMUNITY</span>
            <span style={{ color: YELLOW }}>RADIO</span>
          </div>
          <div style={{ display: 'flex', color: BLACK, fontSize: 24, fontWeight: 900, letterSpacing: 2 }}>
            CHAT · QUIZ · GAMES · WTF
          </div>
        </div>
        <div style={{ position: 'absolute', left: 56, bottom: 40, display: 'flex', color: '#fff', fontSize: 28, fontWeight: 700, letterSpacing: 2 }}>
          spotx.me
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: f },
  );
}

/**
 * Κάρτα για εσωτερικές σελίδες: κόκκινο φόντο, μεγάλος τίτλος αριστερά,
 * εικόνα (εξώφυλλο game ή quiz) δεξιά.
 */
export async function pageCard({
  kicker,
  title,
  subtitle,
  image,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  image?: string | null;
}) {
  const [logo, f, cover] = await Promise.all([
    loadPng('/xlogo.webp').catch(() => null),
    fonts(),
    image ? loadPng(image).catch(() => null) : Promise.resolve(null),
  ]);

  // το εξώφυλλο εμφανίζεται σε πλάτος 540px, με τις αναλογίες του
  const coverW = 540;
  const coverH = cover ? Math.round((coverW * cover.height) / cover.width) : 0;

  // ο τίτλος μικραίνει όσο μακραίνει, για να χωράει πάντα στη στήλη του
  const colW = cover ? 480 : 1000;
  const longestLine = Math.max(...title.split(' ').map((w) => w.length), Math.min(title.length, 14));
  const size = Math.max(48, Math.min(120, Math.floor(colW / (longestLine * 0.56))));

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: RED,
          fontFamily: 'RC',
          padding: '56px 56px 44px',
          position: 'relative',
        }}
      >
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            src={logo.uri}
            height={92}
            width={(92 * logo.width) / logo.height}
            style={{ position: 'absolute', left: 56, top: 44 }}
          />
        )}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: colW, height: '100%', paddingTop: 40 }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              background: BLACK,
              color: YELLOW,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 4,
              padding: '8px 16px',
            }}
          >
            {kicker}
          </div>
          <div style={{ display: 'flex', marginTop: 18, color: BLACK, fontSize: size, fontWeight: 900, lineHeight: 0.95 }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ display: 'flex', marginTop: 18, color: '#fff', fontSize: 30, fontWeight: 700, lineHeight: 1.25 }}>
              {subtitle}
            </div>
          )}
        </div>
        <div style={{ position: 'absolute', left: 56, bottom: 40, display: 'flex', color: '#fff', fontSize: 28, fontWeight: 700, letterSpacing: 2 }}>
          spotx.me
        </div>

        {cover && (
          <div
            style={{
              position: 'absolute',
              right: 56,
              top: cover ? Math.max(60, 315 - coverH / 2) : 150,
              display: 'flex',
              border: `8px solid ${BLACK}`,
              boxShadow: `18px 18px 0 ${YELLOW}`,
              transform: 'rotate(3deg)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={cover.uri} width={coverW} height={coverH} style={{ objectFit: 'cover' }} />
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: f },
  );
}

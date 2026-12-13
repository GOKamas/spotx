import { ImageResponse } from 'next/og';
import { createElement } from 'react';
import { loadPng } from './imageData';

/**
 * Εικονίδιο εφαρμογής: το λογότυπο (xlogo.webp) πάνω σε κόκκινο τετράγωνο.
 * `logoWidth` = τι ποσοστό του πλάτους πιάνει το λογότυπο
 * (στα "maskable" μικρότερο, γιατί το Android κόβει τις γωνίες σε κύκλο/σταγόνα).
 */
export async function appIconPng(size: number, logoWidth: number): Promise<ArrayBuffer> {
  const logo = await loadPng('/xlogo.webp').catch(() => null);
  let w = Math.round(size * logoWidth);
  let h = logo ? Math.round((w * logo.height) / logo.width) : 0;
  if (h > size * 0.8) {
    h = Math.round(size * 0.8);
    w = logo ? Math.round((h * logo.width) / logo.height) : w;
  }
  const res = new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#d50e11',
        },
      },
      logo ? createElement('img', { src: logo.uri, width: w, height: h }) : null,
    ),
    { width: size, height: size },
  );
  return res.arrayBuffer();
}

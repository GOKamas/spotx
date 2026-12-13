import { NextRequest, NextResponse } from 'next/server';
import { isIP } from 'node:net';
import { clientIp } from '@/lib/pusherServer';

export const dynamic = 'force-dynamic';

/** Ιδιωτικές/τοπικές IP (localhost, οικιακό δίκτυο) δεν λένε τίποτα για την τοποθεσία */
function isPublicIp(ip: string) {
  if (!isIP(ip)) return false;
  return !/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|fe80:)/i.test(ip);
}

/**
 * Καιρός για τον επισκέπτη. Το κλειδί του weatherapi.com μένει ΜΟΝΟ στον server
 * (env: WEATHER_API_KEY), αλλά στέλνουμε την IP του επισκέπτη, ώστε το weatherapi
 * να βρει την πόλη του — όπως έκανε και το παλιό site από τον browser.
 * Αν δεν βρεθεί IP: η εκτίμηση του Vercel, και στο τέλος Θεσσαλονίκη.
 */
export async function GET(req: NextRequest) {
  const key = process.env.WEATHER_API_KEY;
  if (!key) return new NextResponse(null, { status: 204 });

  const ip = clientIp(req.headers);
  const lat = req.headers.get('x-vercel-ip-latitude');
  const lon = req.headers.get('x-vercel-ip-longitude');
  const q = isPublicIp(ip) ? ip : lat && lon ? `${lat},${lon}` : 'Thessaloniki';

  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${key}&q=${encodeURIComponent(q)}&lang=el`,
      { next: { revalidate: 600 } },
    );
    if (!res.ok) return new NextResponse(null, { status: 204 });
    const data = await res.json();
    return NextResponse.json(
      {
        city: data.location?.name ?? 'Θεσσαλονίκη',
        temp: Math.round(data.current?.temp_c ?? 0),
        text: data.current?.condition?.text ?? '',
        // το icon έρχεται ως "//cdn.weatherapi.com/..." — το κάνουμε https
        icon: data.current?.condition?.icon ? `https:${data.current.condition.icon}` : '',
      },
      // private: κάθε επισκέπτης έχει τον δικό του καιρό, δεν μοιράζεται σε cache
      { headers: { 'Cache-Control': 'private, max-age=600' } },
    );
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}

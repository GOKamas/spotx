import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Καιρός για το μενού. Το κλειδί του weatherapi.com μένει πλέον ΜΟΝΟ στον server
 * (env: WEATHER_API_KEY). Η τοποθεσία βγαίνει από τα geo headers του Vercel,
 * με Θεσσαλονίκη ως fallback.
 */
export async function GET(req: NextRequest) {
  const key = process.env.WEATHER_API_KEY;
  if (!key) return new NextResponse(null, { status: 204 });

  const lat = req.headers.get('x-vercel-ip-latitude');
  const lon = req.headers.get('x-vercel-ip-longitude');
  const q = lat && lon ? `${lat},${lon}` : 'Thessaloniki';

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
      { headers: { 'Cache-Control': 'private, max-age=600' } },
    );
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}

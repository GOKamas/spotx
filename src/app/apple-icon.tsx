import { appIconPng } from '@/lib/appIcon';

// Εικονίδιο για iPhone/iPad ("Προσθήκη στην οθόνη Αφετηρίας")
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default async function AppleIcon() {
  const png = await appIconPng(180, 0.86);
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}

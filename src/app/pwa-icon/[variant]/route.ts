import { appIconPng } from '@/lib/appIcon';

// Τα εικονίδια φτιάχνονται μία φορά στο build
export const dynamic = 'force-static';

const VARIANTS = {
  '192': { size: 192, logo: 0.86 },
  '512': { size: 512, logo: 0.86 },
  'maskable-512': { size: 512, logo: 0.62 },
} as const;

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const v = VARIANTS[variant as keyof typeof VARIANTS];
  if (!v) return new Response('Not found', { status: 404 });
  const png = await appIconPng(v.size, v.logo);
  return new Response(png, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' },
  });
}

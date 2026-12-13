import SiteShell from '@/components/layout/SiteShell';

// Όλες οι σελίδες του site (εκτός από το /studio) περνάνε από εδώ
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

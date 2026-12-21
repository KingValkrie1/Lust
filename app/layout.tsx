import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import './globals.css';
import { AgeGate, BottomNav, SiteFooter, SiteHeader } from '@/components/site';

export const metadata: Metadata = {
  title: { default: 'Lust — Koleksi after dark', template: '%s | Lust' },
  description: 'Katalog lokal untuk pengunjung dewasa.',
  robots: { index: false, follow: false, nocache: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const confirmed = (await cookies()).get('lust-age-confirmed')?.value === 'yes';
  const requestedPath = (await headers()).get('x-lust-path') || '/';
  const returnTo = requestedPath === '/age-gate' || requestedPath.startsWith('/age-confirm') ? '/' : requestedPath;
  if (!confirmed) return <html lang="id"><body><AgeGate returnTo={returnTo} /></body></html>;
  return <html lang="id"><body><SiteHeader /><main className="main-content">{children}</main><SiteFooter /><BottomNav /></body></html>;
}

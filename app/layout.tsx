import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { AgeNotice, BottomNav, SiteFooter, SiteHeader } from '@/components/site';

export const metadata: Metadata = {
  title: { default: 'Lust — Koleksi after dark', template: '%s | Lust' },
  description: 'Katalog lokal untuk pengunjung dewasa.',
  robots: { index: false, follow: false, nocache: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const confirmed = (await cookies()).get('lust-age-confirmed')?.value === 'yes';
  return <html lang="id"><body><SiteHeader /><AgeNotice confirmed={confirmed} /><main className="main-content">{children}</main><SiteFooter /><BottomNav /></body></html>;
}

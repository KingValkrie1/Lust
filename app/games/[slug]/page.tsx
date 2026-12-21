import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getItem, byKind } from '@/lib/catalog';
import { PageHeading } from '@/components/site';
export function generateStaticParams() { return byKind('Game').map(({ slug }) => ({ slug })); }
export default async function GameDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const item = getItem(slug); if (!item || item.kind !== 'Game') notFound();
  return <><PageHeading eyebrow="Detail game" title={item.title} description={item.summary} /><div className="profile-card"><h2>Informasi</h2><p>Jenis: {item.kind} · Tag: {item.tags.join(', ')}</p><p>Ini adalah entri contoh lokal; belum ada permainan yang di-host.</p></div><Link href="/games" className="button secondary">Kembali ke Games</Link></>;
}

import { notFound } from 'next/navigation';
import { getItem, byKind } from '@/lib/catalog';
import { CatalogDetail } from '@/components/site';
export function generateStaticParams() { return byKind('Game').map(({ slug }) => ({ slug })); }
export default async function GameDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const item = getItem(slug); if (!item || item.kind !== 'Game') notFound();
  return <CatalogDetail item={item} />;
}

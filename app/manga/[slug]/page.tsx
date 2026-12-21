import { notFound } from 'next/navigation';
import { CatalogDetail } from '@/components/site';
import { byKind, getItem } from '@/lib/catalog';

export function generateStaticParams() { return byKind('Manga').map(({ slug }) => ({ slug })); }

export default async function MangaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item || item.kind !== 'Manga') notFound();
  return <CatalogDetail item={item} />;
}

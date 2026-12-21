import { notFound } from 'next/navigation';
import { CatalogDetail } from '@/components/site';
import { byKind, getItem } from '@/lib/catalog';

export function generateStaticParams() { return byKind('Video').map(({ slug }) => ({ slug })); }

export default async function VideoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item || item.kind !== 'Video') notFound();
  return <CatalogDetail item={item} />;
}

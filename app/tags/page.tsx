import Link from 'next/link';
import { items } from '@/lib/catalog';
import { ItemList, PageHeading } from '@/components/site';
export const metadata = { title: 'Tags' };
export default async function TagsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) { const { tag = '' } = await searchParams; const tags = [...new Set(items.flatMap((item) => item.tags))].sort(); const results = tag ? items.filter((item) => item.tags.includes(tag)) : []; return <><PageHeading eyebrow="Jelajahi" title="Tags" description="Tag dari katalog contoh lokal." /><div className="tag-list">{tags.map((value) => <Link className="tag" key={value} href={`/tags?tag=${encodeURIComponent(value)}`} aria-current={value === tag ? 'page' : undefined}>{value}</Link>)}</div>{tag && <><h2 className="section-heading">Hasil: {tag}</h2><ItemList entries={results} showDownload={results.every((item) => item.kind === 'Manga')} /></>}</>; }

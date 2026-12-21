import Link from 'next/link';
import { items } from '@/lib/catalog';
import { PageHeading } from '@/components/site';
export const metadata = { title: 'Tags' };
export default function TagsPage() { const tags = [...new Set(items.flatMap((item) => item.tags))].sort(); return <><PageHeading eyebrow="Jelajahi" title="Tags" description="Tag dari katalog contoh lokal." /><div className="tag-list">{tags.map((tag) => <Link className="tag" key={tag} href={`/videos?q=${encodeURIComponent(tag)}`}>{tag}</Link>)}</div></>; }

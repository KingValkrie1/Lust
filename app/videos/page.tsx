import { items } from '@/lib/catalog';
import { ItemList, PageHeading } from '@/components/site';
export const metadata = { title: 'Videos' };
export default async function VideosPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams; const query = q.trim().toLocaleLowerCase('id');
  const results = items.filter((item) => item.kind === 'Video' && (!query || `${item.title} ${item.summary} ${item.tags.join(' ')}`.toLocaleLowerCase('id').includes(query)));
  return <><PageHeading eyebrow="Katalog" title="Videos" description="Daftar video contoh dengan data lokal." /><form className="search-form"><div className="field"><label htmlFor="q">Cari video</label><input id="q" name="q" defaultValue={q} /></div><button className="button" type="submit">Cari</button></form><ItemList entries={results} /></>;
}

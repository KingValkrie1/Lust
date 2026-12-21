import Link from 'next/link';
import { byKind } from '@/lib/catalog';
import { ItemList, PageHeading } from '@/components/site';

export default function HomePage() {
  return <><PageHeading eyebrow="Lust · 18+" title="Koleksi after dark" description="Katalog contoh lokal untuk video, game, dan manga. Semua konten hanya fiksi dan ditujukan bagi pengunjung dewasa." /><form className="search-form" action="/videos"><div className="field"><label htmlFor="q">Cari katalog</label><input id="q" name="q" placeholder="Judul atau kata kunci" /></div><button className="button" type="submit">Cari</button></form><h2 className="section-heading">Video pilihan <Link href="/videos">Lihat semua</Link></h2><ItemList entries={byKind('Video')} /><h2 className="section-heading">Games <Link href="/games">Lihat semua</Link></h2><ItemList entries={byKind('Game')} /></>;
}

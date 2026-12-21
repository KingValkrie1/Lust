import { byKind } from '@/lib/catalog';
import { ItemList, PageHeading } from '@/components/site';
export const metadata = { title: 'Manga' };
export default function MangaPage() { return <><PageHeading eyebrow="Katalog unduhan" title="Manga" description="Katalog saja. Manga tidak dibaca di situs ini." /><div className="notice">Tautan unduhan contoh belum disediakan. Tidak ada reader atau daftar chapter.</div><ItemList entries={byKind('Manga')} showDownload /></>; }

import { byKind } from '@/lib/catalog';
import { ItemList, PageHeading } from '@/components/site';
export const metadata = { title: 'Games' };
export default function GamesPage() { return <><PageHeading eyebrow="Katalog" title="Games" description="Pilihan game cerita fiksi untuk pengunjung dewasa." /><ItemList entries={byKind('Game')} /></>; }

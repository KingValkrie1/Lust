export type CatalogItem = {
  slug: string;
  title: string;
  kind: 'Video' | 'Game' | 'Manga';
  summary: string;
  tags: string[];
};

export const items: CatalogItem[] = [
  { slug: 'senja-di-kota', title: 'Senja di Kota', kind: 'Video', summary: 'Koleksi visual fiksi dengan suasana kota malam.', tags: ['Drama', 'Kota'] },
  { slug: 'ruang-rahasia', title: 'Ruang Rahasia', kind: 'Video', summary: 'Antologi fiksi bertema misteri dan hubungan dewasa.', tags: ['Misteri', 'Antologi'] },
  { slug: 'after-hours', title: 'After Hours', kind: 'Game', summary: 'Game cerita interaktif berlatar studio kreatif.', tags: ['Cerita', 'Interaktif'] },
  { slug: 'moonlit-archive', title: 'Moonlit Archive', kind: 'Game', summary: 'Petualangan naratif untuk pemain dewasa.', tags: ['Petualangan', 'Naratif'] },
  { slug: 'catatan-tengah-malam', title: 'Catatan Tengah Malam', kind: 'Manga', summary: 'Katalog fiksi dewasa. Unduhan demo tidak tersedia.', tags: ['Drama', 'Fiksi'] },
  { slug: 'kisah-di-balik-pintu', title: 'Kisah di Balik Pintu', kind: 'Manga', summary: 'Kisah fiksi tentang rahasia dan pilihan hidup.', tags: ['Misteri', 'Drama'] },
];

export function byKind(kind: CatalogItem['kind']) { return items.filter((item) => item.kind === kind); }
export function getItem(slug: string) { return items.find((item) => item.slug === slug); }

import Link from 'next/link';
import type { CatalogItem } from '@/lib/catalog';

const nav = [['/', 'Beranda'], ['/videos', 'Videos'], ['/games', 'Games'], ['/manga', 'Manga'], ['/tags', 'Tags'], ['/request', 'Request'], ['/profile', 'Profil']];

export function SiteHeader() {
  return <header className="site-header"><Link href="/" className="brand">LUST <span>18+</span></Link><nav aria-label="Navigasi utama" className="top-nav">{nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav><details className="mobile-menu"><summary aria-label="Buka menu">Menu</summary><nav aria-label="Semua halaman">{nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav></details></header>;
}

export function AgeGate({ returnTo }: { returnTo: string }) {
  return <main className="age-gate"><section className="age-gate-card"><p className="eyebrow">Lust · khusus dewasa</p><h1>Konfirmasi usia 18+</h1><p>Katalog ini hanya untuk orang dewasa. Konfirmasi usia untuk melanjutkan.</p><form action="/age-confirm" method="post"><input type="hidden" name="returnTo" value={returnTo} /><button className="button" type="submit">Saya berusia 18+</button></form></section></main>;
}

export function SiteFooter() {
  return <footer className="site-footer"><p>Lust · Koleksi fiksi untuk dewasa</p><p>Konten contoh lokal · Mode demo</p></footer>;
}

export function BottomNav() {
  return <nav className="bottom-nav" aria-label="Navigasi bawah">{nav.slice(0, 5).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>;
}

export function ItemList({ entries, showDownload = false }: { entries: CatalogItem[]; showDownload?: boolean }) {
  if (!entries.length) return <p className="empty">Belum ada hasil.</p>;
  return <div className="item-list">{entries.map((item) => { const detailPath = item.kind === 'Video' ? `/videos/${item.slug}` : item.kind === 'Manga' ? `/manga/${item.slug}` : `/games/${item.slug}`; const download = showDownload || item.kind === 'Manga'; return <article className="item-row" key={item.slug}><div className="thumb" aria-label="Thumbnail contoh">SAMPLE</div><div className="item-copy"><p className="eyebrow">{item.kind} · {item.tags.join(' · ')}</p><h2>{item.title}</h2><p>{item.summary}</p></div><div className="item-action">{download ? <span className="button secondary" aria-label="Unduhan belum tersedia">Belum tersedia (demo)</span> : <Link className="button secondary" href={detailPath}>Detail</Link>}</div></article>; })}</div>;
}

export function CatalogDetail({ item }: { item: CatalogItem }) {
  return <><PageHeading eyebrow={`Detail ${item.kind.toLocaleLowerCase('id')}`} title={item.title} description={item.summary} /><div className="profile-card"><h2>Informasi</h2><p>Jenis: {item.kind} · Tag: {item.tags.join(', ')}</p>{item.kind === 'Manga' ? <p>Unduhan belum tersedia (demo). Manga tidak dibaca di situs ini.</p> : <p>Ini adalah entri contoh lokal; belum ada media yang di-host.</p>}</div>{item.kind === 'Manga' ? <span className="button secondary">Belum tersedia (demo)</span> : <Link href={item.kind === 'Video' ? '/videos' : '/games'} className="button secondary">Kembali ke {item.kind === 'Video' ? 'Videos' : 'Games'}</Link>}</>;
}

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header>;
}

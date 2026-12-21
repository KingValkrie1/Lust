import Link from 'next/link';
import type { CatalogItem } from '@/lib/catalog';

const nav = [['/', 'Beranda'], ['/videos', 'Videos'], ['/games', 'Games'], ['/manga', 'Manga'], ['/tags', 'Tags'], ['/request', 'Request'], ['/profile', 'Profil']];

export function SiteHeader() {
  return <header className="site-header"><Link href="/" className="brand">LUST <span>18+</span></Link><nav aria-label="Navigasi utama" className="top-nav">{nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav></header>;
}

export function AgeNotice({ confirmed }: { confirmed: boolean }) {
  return <aside className="age-notice"><strong>18+</strong><span>{confirmed ? 'Usia 18+ dikonfirmasi untuk sesi ini.' : 'Khusus dewasa. Konfirmasi usia untuk sesi ini; katalog tetap dapat dilihat.'}</span>{!confirmed && <form action="/age-confirm" method="post"><button type="submit">Saya berusia 18+</button></form>}</aside>;
}

export function SiteFooter() {
  return <footer className="site-footer"><p>Lust · Koleksi fiksi untuk dewasa</p><p>Konten contoh lokal · Mode demo</p></footer>;
}

export function BottomNav() {
  return <nav className="bottom-nav" aria-label="Navigasi bawah">{nav.slice(0, 5).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>;
}

export function ItemList({ entries, showDownload = false }: { entries: CatalogItem[]; showDownload?: boolean }) {
  if (!entries.length) return <p className="empty">Belum ada hasil.</p>;
  return <div className="item-list">{entries.map((item) => <article className="item-row" key={item.slug}><div className="thumb" aria-label="Thumbnail contoh">SAMPLE</div><div className="item-copy"><p className="eyebrow">{item.kind} · {item.tags.join(' · ')}</p><h2>{item.title}</h2><p>{item.summary}</p></div><div className="item-action">{showDownload ? <a className="button" href="#download-demo">Download</a> : <Link className="button secondary" href={`/games/${item.slug}`}>Detail</Link>}</div></article>)}</div>;
}

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header>;
}

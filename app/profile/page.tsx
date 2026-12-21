import Link from 'next/link';
import { PageHeading } from '@/components/site';
export const metadata = { title: 'Profil' };
export default function ProfilePage() { return <><PageHeading eyebrow="Pengunjung" title="Profil" description="Penjelajahan katalog tidak memerlukan akun." /><div className="profile-card"><h2>Mode tamu</h2><p>Fitur akun belum tersedia. Tidak ada login atau pendaftaran.</p></div><nav className="profile-links" aria-label="Tautan profil"><Link href="/videos">Daftar video</Link><Link href="/games">Daftar games</Link><Link href="/manga">Katalog manga</Link><Link href="/request">Kirim request</Link></nav></>; }

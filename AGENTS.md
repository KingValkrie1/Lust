# AGENTS.md: aturan untuk AI coding

Dibaca oleh opencode, Codex, Claude Code, dan AI lain. Sumber kerja lengkap: `docs/REBRAND-LUST.md`. Kalau ada konflik, file ini menang.

## ATURAN TETAP #1: konten tampil penuh tanpa animasi

- Animasi hanya tambahan di atas konten yang sudah terlihat, bukan syarat agar konten muncul.
- CSS dasar (state default) dilarang menyembunyikan apa pun: tanpa `opacity: 0`, `visibility: hidden`, `translate`, `scale`, atau `clip-path`. Keadaan awal animasi hanya boleh ada di dalam `@keyframes` (dengan `animation-fill-mode: backwards`) atau lewat class yang ditambahkan JavaScript setelah hydrate.
- Pembungkus halaman dan layout dilarang memakai `transform`, `filter`, `will-change`, `perspective`, atau `contain`, karena merusak elemen `position: fixed` seperti bottom nav.
- Sebelum menyatakan selesai, buka setiap halaman dengan JavaScript dimatikan dan `prefers-reduced-motion: reduce` aktif. Semua konten harus tampil dan bottom nav harus menempel di bawah layar. Kalau tidak lulus, tugas belum selesai.
- Wajib ada di CSS global: `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }`

## Aturan lain

1. Jangan sentuh database, skema Supabase, atau file migrasi. Pakai data contoh (mock) lokal.
2. Kerja di branch fitur, bukan langsung di `main`. Commit kecil, pesan commit bahasa Inggris singkat.
3. Jangan hapus fitur yang ada: Request, admin requests, Manga, menu hamburger. Rute dan fungsi tetap.
4. Manga tidak dibaca di website: hanya katalog dan tombol download lewat link safelinku yang diisi admin. Tanpa reader, tanpa daftar chapter.
5. Tidak ada gambar eksplisit atau berhak cipta di repo. Cover dan hero pakai placeholder gradient berlabel "SAMPLE".
6. Jangan membuat maskot karakter manusia bergaya chibi atau yang terkesan anak-anak. Pakai siluet kelinci, telinga, atau bulan sabit.
7. Jangan install dependensi baru kecuali benar-benar perlu. Lingkungan: Ubuntu proot-distro di Termux, RAM terbatas. Tanpa three.js atau GSAP.
8. Jalankan `npm run lint` dan `npm run build` di akhir setiap fase dan perbaiki semua error.
9. Jangan klaim sesuatu berfungsi kalau belum dijalankan atau diuji. Laporkan jujur apa yang belum teruji.
10. Jangan menambahkan fitur "lapor link rusak" (tombol laporan di download atau daftar link mati di admin). Keputusan pemilik.

## Brand singkat

Nama **Lust**, tagline "Koleksi after dark.", palet hitam #0D0B10 + crimson #C2185B + emas #F1D9A8 / #FFC34D. Lengkapnya di `docs/BRAND.md`.

## Bug terbuka

Halaman Manga di production (Vercel) hanya menampilkan skeleton gelap kosong di HP mode biasa, tapi normal di "Situs desktop". Curigai: media query, `100vh`/`dvh`, state hydrate yang menahan skeleton, atau `transform` di layout. Perbaiki sesuai Aturan #1 dan catat penyebabnya.

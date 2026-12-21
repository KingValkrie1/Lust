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

## Tata letak dan tampilan (masukan pemilik, mengalahkan `docs/REBRAND-LUST.md` kalau bertentangan)

- Jangan pakai thumbnail besar-besar sebagai default. Default di HP: tampilan Daftar (thumbnail sekitar 64 px di kiri, info padat di kanan) atau grid kecil 3 kolom. Grid besar hanya sebagai pilihan. Lihat `docs/FEATURES.md` nomor 28 dan 29.
- Tampilan harus terasa polos dan padat seperti situs katalog, bukan template: satu warna aksen flat, latar abu-hitam netral, tanpa gradient dan glow, satu font sans, sudut kecil (sekitar 4 px).
- Tanpa animasi dekoratif (kilau emas, carousel otomatis, efek bercahaya). Animasi hanya yang berguna: respons tekan dan gambar muncul halus saat dimuat.

## Keamanan (wajib, detail di `docs/SECURITY.md`)

- Keamanan diutamakan di atas kecepatan dan tampilan. Kalau ada konflik, pilih yang lebih aman dan laporkan.
- Jangan pernah menaruh rahasia (kunci, token, service role key) di kode, di `NEXT_PUBLIC_*`, atau di git.
- RLS wajib aktif di setiap tabel Supabase baru. Otorisasi admin diperiksa di server, bukan hanya di UI.
- Validasi semua input di server dengan skema (zod). Jangan pakai `dangerouslySetInnerHTML` untuk data user atau admin.
- URL dari admin atau user: hanya `https:`, tautan keluar pakai `rel="noopener noreferrer"`, tanpa redirect dari parameter query.
- Pasang rate limit di login, daftar, request, lapor link, dan pencarian.
- Password mengikuti `docs/AUTH.md` (minimal 12 karakter, cek password bocor, hash argon2id atau bcrypt).
- Tidak boleh ada konten yang menampilkan anak di bawah umur, termasuk karakter yang digambarkan seperti anak-anak. Jangan membuat data contoh, maskot, atau teks yang mengarah ke sana.
- Jangan menambah pelacak pihak ketiga.
- Kalau menemukan celah, laporkan di hasil kerja dengan jelas, jangan disembunyikan.

## Pengerasan maksimum (detail di `docs/HARDENING.md`, kode di `security-kit/`)

- Pasang `security-kit/` ke app: middleware CSP bernonce, header, `requireAdmin()` (getUser + AAL2 + admin_users, non-admin 404), rate limit gagal-aman, `safe-url`, `upload-validate`, skema zod.
- Setiap route handler tulis mengikuti pola `security-kit/lib/admin-api-example.ts` (cek Origin, rate limit, requireAdmin, zod, audit log).
- JANGAN minta, baca, atau tempel `.env`, service role key, atau token. Pakai `.env.example`. Kalau butuh kunci, minta pemilik mengisinya sendiri di Vercel.
- Jangan longgarkan CSP dengan `unsafe-inline` atau `unsafe-eval` di produksi. Jalankan `security-kit/supabase/rls-tests.sql` setiap skema berubah.
- Kerjakan dan buktikan 10 poin di `docs/CHECKLIST-10.md` (izin, IDOR, RLS, hash, login, MFA, SQL, XSS, upload, CSRF). Jalankan `bash security-kit/scripts/audit.sh src` dan lampirkan hasilnya.
- Laporkan apa yang belum teruji. Kode di `security-kit/` belum dijalankan di app asli.

## Halaman admin (detail di `docs/ADMIN.md`)

- Pemilik bukan programmer: semua kerja rutin (tambah konten, upload thumbnail, pasang link) harus bisa lewat `/admin`. Bahasa Indonesia sederhana, mobile dulu.
- Cek admin di server di setiap halaman dan API. Non-admin dapat 404. Admin wajib 2FA.
- Upload gambar: validasi magic bytes di server, re-encode dengan sharp, nama acak, tanpa SVG.
- Link hanya https dan harus lolos daftar domain yang diizinkan. Konfirmasi 18+ wajib. Penjaga kata pemblokir wajib ada.
- Hapus = ke sampah 30 hari. Semua perubahan masuk audit log.
- `docs/admin-schema.sql` hanya USULAN. Jangan jalankan migrasi tanpa persetujuan pemilik.

## Brand singkat

Nama **Lust**, tagline "Koleksi after dark.", palet hitam #0D0B10 + crimson #C2185B + emas #F1D9A8 / #FFC34D. Lengkapnya di `docs/BRAND.md`.

## Bug terbuka

Halaman Manga di production (Vercel) hanya menampilkan skeleton gelap kosong di HP mode biasa, tapi normal di "Situs desktop". Curigai: media query, `100vh`/`dvh`, state hydrate yang menahan skeleton, atau `transform` di layout. Perbaiki sesuai Aturan #1 dan catat penyebabnya.

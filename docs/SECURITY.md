# Keamanan Lust

Panduan keamanan untuk aplikasi Next.js + Supabase + Vercel. Ini daftar kerja untuk AI coding dan untuk pemilik. Bukan nasihat hukum.

Urutan prioritas: (1) data dan akun user, (2) panel admin, (3) link download, (4) kepatuhan dan kebijakan konten, (5) operasional.

## 1. Rahasia dan akses

- Semua kunci ada di environment variable Vercel, bukan di kode. `.env*` sudah di `.gitignore`; sediakan `.env.example` tanpa nilai asli.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server, tidak pernah di komponen client atau variabel berawalan `NEXT_PUBLIC_`. Hanya anon key yang boleh publik.
- Kalau ada kunci yang pernah masuk ke git, anggap bocor: putar (rotate) kuncinya, jangan cuma menghapus file.
- Aktifkan GitHub secret scanning dan push protection pada repo. Tambah `gitleaks` sebagai pre-commit hook.
- Akun GitHub, Vercel, dan Supabase milik pemilik wajib memakai 2FA.

## 2. Database (Supabase)

- **Row Level Security (RLS) aktif di SEMUA tabel**, termasuk tabel baru. Tabel tanpa policy berarti tertutup; jangan membuat policy `using (true)` untuk tabel berisi data user.
- User hanya boleh membaca dan mengubah barisnya sendiri (`auth.uid() = user_id`).
- Peran admin disimpan di database (tabel peran atau klaim yang tidak bisa diubah user), bukan di `localStorage` atau metadata yang bisa diedit user.
- Semua query lewat Supabase client atau query berparameter. Tidak ada SQL hasil gabungan string dari input user.
- Migrasi 0012 dan 0013 belum dijalankan. Sebelum dijalankan, periksa policy RLS di dalamnya.
- Cadangan (backup) rutin dan uji pemulihannya sekali.

## 3. Login dan sesi

- Aturan password: lihat `docs/AUTH.md`.
- Cookie sesi: `HttpOnly`, `Secure`, `SameSite=Lax`.
- Pesan error login sama untuk "email salah" dan "password salah". Reset password lewat token sekali pakai yang kedaluwarsa.
- Rate limit: login, daftar, reset password, request, lapor link, dan pencarian. Tambah CAPTCHA (misalnya Cloudflare Turnstile) di Daftar, Request, dan Lapor link.
- Admin: 2FA (TOTP) wajib.

## 4. Panel admin dan API

- Otorisasi diperiksa **di server** pada setiap route handler dan server action. Menyembunyikan tombol di UI bukan pengamanan.
- Validasi semua input di server dengan skema (misalnya zod): tipe, panjang maksimum, nilai yang diizinkan. Tolak, jangan "perbaiki diam-diam".
- Server Actions Next.js memeriksa origin secara bawaan. Untuk route POST buatan sendiri, periksa header `Origin` agar tahan CSRF.
- Catat aksi admin (siapa, apa, kapan) di tabel log. Jangan simpan password atau token di log.

## 5. Link download (safelinku) dan lapor link

- URL yang diisi admin atau user divalidasi: hanya `https:`, tolak `javascript:`, `data:`, dan skema lain. Pertimbangkan allowlist domain (misalnya safelinku saja).
- Semua tautan keluar memakai `rel="noopener noreferrer"` dan `target="_blank"`.
- Tidak ada redirect ke URL dari parameter query tanpa allowlist (cegah open redirect).
- Fitur lapor link: batasi per user/IP, gabungkan laporan ganda, dan simpan hanya alasan, ID item, dan waktu. Kalau suatu saat server mengecek link otomatis, cegah SSRF: hanya `https`, blokir alamat IP privat dan localhost, pasang timeout dan batas ukuran respons.
- Teks yang tampil dari input (judul, deskripsi, catatan request) dirender sebagai teks. Jangan pernah memakai `dangerouslySetInnerHTML` untuk data dari user atau admin.

## 6. Header dan transport

Atur di `next.config` (atau middleware):

- `Content-Security-Policy` ketat (nonce untuk script; `frame-ancestors 'none'`).
- `Strict-Transport-Security` (HSTS), `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin`; untuk tautan keluar ke host download pakai `noreferrer` supaya asal situs tidak bocor.
- `Permissions-Policy` yang mematikan kamera, mikrofon, dan geolokasi.
- Semua trafik HTTPS saja.

## 7. Privasi user

- Kumpulkan data seminimal mungkin: email dan hash password. Jangan simpan tanggal lahir atau KTP.
- Tanpa pelacak pihak ketiga. Kalau perlu analitik, pakai yang ramah privasi (Plausible atau Umami).
- Jangan simpan IP lebih lama dari perlu (misalnya untuk rate limit saja, lalu hapus).
- Sediakan "Hapus akun dan semua data saya".
- Halaman riwayat, simpanan, dan unduhan hanya terlihat oleh pemiliknya.

## 8. Age gate dan kebijakan konten

- Age gate saat ini hanya pernyataan mandiri (klik "I am 18 or older"). Itu bukan verifikasi umur yang sah; jangan menyebutnya begitu di UI.
- **Tidak boleh ada konten yang menampilkan anak di bawah umur**, termasuk karakter yang digambarkan atau ditulis sebagai anak-anak. Admin wajib memeriksa tiap judul sebelum dipublikasikan, dan judul yang melanggar dihapus. Sediakan alamat kontak untuk laporan dan penghapusan (takedown).
- Aturan konten dewasa berbeda per negara. Pemilik perlu memahami hukum yang berlaku untuk dirinya, hoster, dan pengunjung. Footer sudah memuat Terms, Privacy, 2257/Compliance, dan Contact; isi halaman-halaman itu dengan sungguh-sungguh.
- Hormati permintaan penghapusan hak cipta. Cover dan gambar berlisensi tidak ditaruh di repo.

## 9. Pratinjau dan deployment

- Halaman `/design-preview` tidak boleh terindeks: `robots: noindex` dan, bila bisa, aktifkan Deployment Protection di Vercel untuk preview deployment.
- Preview dan production memakai kunci berbeda; preview tidak boleh menyentuh database production.
- Branch `main` diproteksi: perlu pull request sebelum merge.

## 10. Dependensi dan operasional

- Commit `package-lock.json`. Jalankan `npm audit` dan aktifkan Dependabot (atau Renovate).
- Jangan menambah paket tanpa alasan jelas (lihat `AGENTS.md`).
- Pantau error dengan Sentry atau sejenisnya dengan PII dimatikan.
- Punya rencana insiden: siapa yang dihubungi, kunci apa yang diputar, kapan user diberi tahu.

## Checklist sebelum rilis

- [ ] RLS aktif dan teruji di semua tabel
- [ ] Service role key tidak ada di bundle client (cek hasil build)
- [ ] Otorisasi admin diuji dengan akun non-admin (harus ditolak di server)
- [ ] Rate limit dan CAPTCHA aktif di login, daftar, request, lapor link
- [ ] Header keamanan terpasang (cek dengan securityheaders.com)
- [ ] `/design-preview` noindex dan preview terlindungi
- [ ] 2FA aktif di GitHub, Vercel, Supabase, dan akun admin
- [ ] Halaman Terms, Privacy, Contact (takedown) terisi
- [ ] Backup database diuji pulih

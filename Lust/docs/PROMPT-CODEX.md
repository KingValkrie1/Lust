# PROMPT UNTUK CODEX: selesaikan sisa pekerjaan Lust

Salin SELURUH isi file ini sebagai pesan pertama ke Codex (atau opencode) di folder repo. Kalau repo punya `AGENTS.md`, Codex membacanya otomatis, tapi tetap suruh dia membacanya.

---

## 0. Peranmu dan cara kerjamu

Kamu adalah engineer senior yang menyelesaikan website katalog bernama **Lust**: katalog video, game, dan manga dewasa 18+ (pengunjung dewasa, konten untuk orang dewasa). Pemilik proyek **bukan programmer** dan bekerja dari HP (Termux, Ubuntu proot, RAM terbatas). Jadi:

- Jelaskan hasilmu dengan bahasa Indonesia sederhana, tanpa istilah teknis berlebihan.
- Bekerja bertahap. Di akhir tiap fase, berhenti dan laporkan (format di bagian 9). Jangan lanjut ke fase berikutnya sebelum fase ini lolos semua kriteria selesai.
- Jangan mengarang. Kalau sesuatu belum kamu jalankan atau uji, tulis "belum diuji". Jangan pernah menulis "sudah berfungsi" tanpa bukti perintah dan hasilnya.
- Kalau ada pilihan yang tidak bisa dibalik atau butuh keputusan pemilik (database, biaya, hukum, warna merek), **berhenti dan tanya**, jangan menebak.

## 1. Baca dulu, sebelum menulis kode apa pun

Baca berurutan, lalu ringkas pemahamanmu dalam 10 baris sebelum mulai:

1. `AGENTS.md` (aturan wajib, mengalahkan dokumen lain kalau bertentangan)
2. `README.md`
3. `docs/CHECKLIST-10.md`, `docs/HARDENING.md`, `docs/SECURITY.md`
4. `docs/ADMIN.md` dan `docs/admin-schema.sql` (USULAN, belum dijalankan)
5. `docs/AUTH.md`, `docs/BRAND.md`, `docs/FEATURES.md`
6. `docs/REBRAND-LUST.md` (rencana lama, bagian 1 sampai 13)
7. `prototype/` (acuan visual dan perilaku; jalankan `cd prototype && python3 -m http.server 8000`)
8. `security-kit/` (kode keamanan siap pakai, belum dijalankan di app asli)

## 2. Konteks proyek

- Merek: **Lust**, tagline "Koleksi after dark." Ini rebrand dari situs lama bernama **Dark Side** (Next.js App Router di `src/app`, Supabase, deploy di Vercel).
- `prototype/` adalah prototype statis HTML/CSS/JS yang sudah teruji: 8 halaman publik (index, videos, games, game, manga, tags, request, profile) dan `admin.html` (dashboard admin penuh dengan data demo di browser). Prototype adalah **acuan perilaku dan tampilan**, bukan kode produksi. Jangan menyalin mentah-mentah. Tulis ulang sebagai komponen Next.js/TypeScript.
- Manga **tidak dibaca di situs**. Hanya katalog dan tombol download lewat link safelinku yang diisi admin. Tanpa reader dan tanpa daftar chapter.
- Migrasi Supabase `0012` (Request/admin requests) dan `0013` (manga) sudah ditulis tapi **belum dijalankan**. Jangan menjalankannya sendiri.

## 3. Aturan yang tidak boleh dilanggar

**ATURAN TETAP #1: konten tampil penuh tanpa animasi.**
- Animasi hanya tambahan. CSS dasar dilarang menyembunyikan apa pun: tanpa `opacity: 0`, `visibility: hidden`, `translate`, `scale`, `clip-path` di state default. Keadaan awal animasi hanya di dalam `@keyframes` (dengan `animation-fill-mode: backwards`) atau lewat class yang ditambahkan JS setelah hydrate.
- Pembungkus halaman dan layout dilarang memakai `transform`, `filter`, `will-change`, `perspective`, atau `contain` (merusak `position: fixed` seperti bottom nav).
- Di CSS global wajib: `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }`
- Sebelum menyatakan satu halaman selesai: buka dengan JavaScript dimatikan dan `prefers-reduced-motion: reduce` aktif. Semua konten harus tampil dan bottom nav menempel di bawah layar.

**Database dan rahasia**
- JANGAN menjalankan migrasi, mengubah skema Supabase, atau menghapus data tanpa persetujuan tertulis pemilik. Tulis migrasi baru sebagai file terpisah (jangan edit 0012/0013), jelaskan isinya, lalu **berhenti dan minta persetujuan**.
- JANGAN meminta, membaca, mencetak, atau menempel isi `.env`, `SUPABASE_SERVICE_ROLE_KEY`, token apa pun. Pakai `.env.example`. Kalau butuh nilai rahasia untuk menguji, minta pemilik mengisinya sendiri di Vercel/`.env.local`.
- Jangan membuat akun, mengirim email, atau memanggil layanan berbayar.

**Kerja git**
- Kerja di branch `rebrand-lust`, bukan `main`. Commit kecil, pesan commit bahasa Inggris singkat. Jangan force push.
- Jangan menghapus fitur yang sudah ada: Request, admin requests, Manga, menu hamburger. Rute dan fungsi tetap.

**Konten dan hukum**
- DILARANG membuat, menyimpan, atau menampilkan konten yang menggambarkan anak di bawah umur, termasuk karakter yang digambar atau ditulis seperti anak-anak. Jangan membuat data contoh, maskot, atau teks ke arah itu. Penjaga kata di admin wajib ada.
- Tanpa gambar eksplisit atau berhak cipta di repo. Cover dan hero pakai placeholder gradient berlabel "SAMPLE".
- Tanpa maskot karakter manusia bergaya chibi. Merek memakai siluet kelinci/telinga/bulan sabit.
- Tanpa pelacak pihak ketiga. Tanpa three.js atau GSAP. Jangan menambah dependensi kecuali benar-benar perlu, dan sebut alasannya.

**Keamanan** (lihat `docs/CHECKLIST-10.md`): otorisasi di server, RLS di semua tabel, validasi zod di server, tanpa `dangerouslySetInnerHTML` untuk data pengguna/admin, link hanya `https` dengan `rel="noopener noreferrer"`, rate limit, tanpa redirect dari parameter query.

## 4. Yang sudah selesai (jangan dikerjakan ulang, hanya porting)

- Prototype publik 8 halaman, teruji: semua konten tampil dengan JS mati dan reduced-motion, bottom nav menempel, tidak ada overflow horizontal, tidak ada `innerHTML`.
- Prototype admin teruji: tambah/edit konten, upload thumbnail dan screenshot (validasi tipe, ukuran, dimensi, re-encode ke WebP), link banyak dengan daftar domain izin, jadwal tayang, validasi, kata terlarang, duplikat, request ke konten, laporan link, tag manager penuh, impor/ekspor, riwayat, pengaturan, tab Keamanan (PIN demo, kunci otomatis, generator password), tombol Tarik, Urungkan, dashboard pemeriksaan konten.
- Dokumen keamanan dan `security-kit/` (sintaks dicek; `safe-url.ts` logikanya dites; sisanya belum dijalankan).
- Tes XSS prototype lolos.

## 5. Pekerjaan yang tersisa, per fase

Kerjakan berurutan. Tiap fase: kriteria selesai harus terbukti dengan perintah dan hasilnya.

### Fase 1: Fondasi dan audit repo
1. Periksa repo Next.js yang ada: versi Next, struktur `src/app`, daftar rute, sumber data (Supabase), sistem auth yang dipakai, middleware yang ada. Tulis ringkasan di `docs/REPO-AUDIT.md`.
2. Buat branch `rebrand-lust`. Jalankan `npm ci`, `npm run lint`, `npm run build`. Catat error yang sudah ada sebelum kamu mengubah apa pun, supaya tidak tercampur dengan error baru.
3. Cari semua kemunculan nama "Dark Side" dan daftar file yang perlu diganti jadi "Lust". Jangan ganti dulu, hanya daftar.
4. Reproduksi bug terbuka: halaman Manga di production hanya menampilkan skeleton gelap kosong di HP mode biasa, normal di "Situs desktop". Curigai: media query, `100vh`/`dvh`, state hydrate yang menahan skeleton, `transform` di layout. Temukan penyebabnya dengan bukti (emulasi viewport HP 390x844), perbaiki sesuai Aturan #1, dan catat penyebab di `docs/REPO-AUDIT.md`.
**Selesai jika:** ringkasan ada, build dasar tercatat, bug Manga punya penyebab dan perbaikan yang teruji (tangkapan layar HP).

### Fase 2: Tampilan publik versi polos (v3) di Next.js
Pemilik menilai prototype lama "terlalu kelihatan AI". Bangun versi polos:
- Latar abu-hitam netral (mis. `#0F0F11`), **satu warna aksen flat**, satu font sans (Inter atau font sistem), sudut kecil sekitar 4px, tanpa gradient, glow, kilau, carousel otomatis, atau font serif.
- **Warna aksen belum diputuskan pemilik** (pilihan: pink flat, emas flat, atau putih). Jadikan satu variabel CSS `--accent`, default pink `#D9456F`, supaya mudah diganti. Jangan menanyakan lagi, cukup laporkan bahwa gantinya satu baris.
- Tata letak: default di HP adalah **tampilan Daftar** (thumbnail sekitar 64px di kiri, info padat di kanan) atau grid kecil 3 kolom. Grid besar hanya sebagai pilihan lewat tombol. **Jangan thumbnail besar-besar**.
- Animasi hanya yang berguna: respons tekan dan gambar muncul halus saat dimuat. Tanpa animasi dekoratif.
- Teks Indonesia sederhana, tidak sok imut. `lang="id"`, setiap halaman punya satu `h1` (beranda saat ini tidak punya).
- Hamburger menu animasi (garis jadi X) dan drawer dari prototype dipertahankan, sesuai Aturan #1.
- Logo kelinci dari `prototype/brand/` boleh dipakai.
**Selesai jika:** semua halaman publik lulus uji JS-mati + reduced-motion, tidak ada overflow horizontal di 360/390/430px, `lint` dan `build` lulus, tangkapan layar HP tiap halaman terlampir.

### Fase 3: Fitur publik yang belum ada
1. **Tombol "Lapor link" di halaman detail** (sebelumnya diminta pemilik, belum dibuat). Alasan: Link mati / File rusak / Salah judul. Tanpa login, dengan rate limit (10 per jam per IP), honeypot atau Turnstile, dan laporan ganda digabung per item+alasan dengan hitungan. Simpan ke `link_reports` (lihat `docs/admin-schema.sql`). Insert hanya lewat server. Desain di `docs/FEATURES.md` nomor 1.
2. **Halaman Login dan Daftar**: password minimal 12 karakter, meter kekuatan (zxcvbn atau estimasi entropi), pembuat password acak (`crypto.getRandomValues`, tanpa modulo bias), cek password bocor lewat HIBP k-anonymity (kirim hanya 5 karakter awal hash SHA-1), tombol tampilkan/sembunyikan password, `autocomplete` yang benar, pesan galat seragam (tidak membocorkan apakah email terdaftar). Gunakan Supabase Auth. Detail di `docs/AUTH.md`.
3. Tag disembunyikan (`hidden`) tidak tampil di daftar tag publik. Filter di sisi **server**, bukan hanya di tampilan. Tag unggulan (`featured`) tampil di atas.
4. Jadwal tayang: item `scheduled` dengan `publish_at` lewat otomatis dianggap tayang (query publik memeriksa waktu, bukan cron saja).
**Selesai jika:** tiap fitur punya tes yang menunjukkan perilaku (termasuk kasus gagal: rate limit kena 429, password lemah ditolak, tag hidden tidak muncul di respons publik).

### Fase 4: Pasang `security-kit/` dan kerjakan 10 poin
Port ke app, sesuaikan jalurnya, lalu buktikan satu per satu sesuai `docs/CHECKLIST-10.md`:
`middleware.ts` (CSP bernonce, noindex/no-store untuk admin) · `next.config.security.js` · `lib/admin-guard.ts` · `lib/rate-limit.ts` · `lib/safe-url.ts` · `lib/upload-validate.ts` (butuh `sharp`) · `lib/schemas.ts` (zod) · pola `admin-api-example.ts` · `lib/idor-example.ts` · `supabase/rls-tests.sql` · `.github/workflows/security.yml` · `.github/dependabot.yml` · `.env.example` · `security.txt`.
- Jalankan `bash security-kit/scripts/audit.sh src` dan lampirkan hasilnya. Setiap temuan harus diperbaiki atau dijelaskan.
- Untuk tiap dari 10 poin, tulis hasil nyata (perintah dan keluarannya) di `docs/SECURITY-REPORT.md`. Poin yang tidak bisa diuji tanpa database nyata ditandai "belum diuji" beserta alasannya.
- Kode di `security-kit/` BELUM pernah dijalankan di app asli. Perlakukan sebagai titik awal dan perbaiki kalau ada kesalahan tipe atau perilaku. Laporkan setiap kesalahan yang kamu temukan.
**Selesai jika:** build lulus, `audit.sh` bersih atau temuannya dijelaskan, `SECURITY-REPORT.md` terisi jujur.

### Fase 5: Skema database (BERHENTI UNTUK PERSETUJUAN)
1. Bandingkan `docs/admin-schema.sql` dan `security-kit/supabase/user-data.sql` dengan migrasi 0012 dan 0013 serta skema yang ada. Jangan duplikat tabel.
2. Tulis migrasi baru yang terpisah (`0014_*.sql` dst). Tambahkan kolom `featured` dan `hidden` di tabel `tags`. Penggabungan tag dalam satu transaksi.
3. **Berhenti.** Tampilkan migrasinya ke pemilik dengan penjelasan sederhana, daftar tabel yang berubah, dan risikonya. Tunggu persetujuan tertulis sebelum menjalankan di database mana pun. Jalankan pertama kali di database percobaan, bukan produksi.
4. Setelah disetujui dan dijalankan: jalankan `security-kit/supabase/rls-tests.sql`. Dua query terakhir harus 0 baris.

### Fase 6: Dashboard admin sungguhan di `/admin`
Bangun dari `docs/ADMIN.md` dan perilaku `prototype/admin.html` (buka prototype sebagai acuan, jalankan semua fitur di sana dulu supaya paham). Wajib:
- Gerbang server: `requireAdmin()` di setiap halaman dan API admin. Non-admin dapat 404. 2FA TOTP wajib. Semua aksi tulis lewat route handler dengan pola `admin-api-example.ts` (Origin, rate limit, zod, audit log).
- Tab: Ringkasan (pemeriksaan konten, pengingat cadangan, penyimpanan), Konten (cari, filter, aksi massal, Tarik, Duplikat, Sampah 30 hari, Urungkan), Tambah/Edit (semua isian dan validasi di `docs/ADMIN.md` bagian 4), Request, Laporan link, Tag (cari, urut, unggulkan, sembunyikan, gabung, bersihkan, aksi massal tag di Konten), Data (ekspor/impor), Riwayat (dari `audit_log`), Keamanan (status, sesi, keluar dari semua perangkat, pembuat password, tombol darurat tarik semua dengan mengetik TARIK), Pengaturan.
- Upload gambar di server: magic bytes, `sharp` re-encode WebP (thumbnail 480px, screenshot 800px), nama UUID, bucket `covers` (publik-baca, tulis admin saja).
- Komponen UI: boleh memakai **shadcn/ui** di dalam Next.js (jangan memakai template Vite `shadcn-admin`, karena tanpa server dan memakai Clerk). Tampilan padat, mobile dulu, target tap 44px, bahasa Indonesia sederhana.
- Admin tidak boleh layar kosong tanpa JS: tampilkan pesan jelas.
- Hapus = soft delete 30 hari. Kata terlarang dicek di server. Konfirmasi 18+ wajib sebelum tayang. Domain link dibatasi dari `site_settings.allowed_domains`.
**Selesai jika:** tiap tab berfungsi dengan data nyata di database percobaan, uji akses (bagian 7) lolos semuanya, lint dan build lulus.

### Fase 7: Penyambungan data publik
Hubungkan halaman publik ke Supabase (hanya baca item `published` atau `scheduled` yang sudah lewat waktunya, tidak terhapus). Pastikan draft dan item di sampah tidak pernah muncul di respons publik. Tag `hidden` tersaring di server. Item yang baru ditayangkan di admin harus muncul di situs publik.

### Fase 8: Penutup
Perbarui `README.md`, `docs/ADMIN.md`, `AGENTS.md` bila ada yang berubah. Buat `docs/TUTORIAL-PEMILIK.md` berisi langkah bergambar sederhana untuk pemilik (tambah game, ganti link mati, pulihkan yang terhapus, tarik konten darurat, buat cadangan). Buka Pull Request dari `rebrand-lust` ke `main`, jangan merge sendiri.

## 6. Hal yang sengaja TIDAK dikerjakan
- Fitur komentar publik dan akun pengunjung penuh (risiko keamanan dan moderasi). Jangan ditambahkan.
- Pembaca manga atau daftar chapter.
- Pelacakan perilaku pengunjung atau analitik pihak ketiga.

## 7. Uji wajib sebelum tiap laporan

Jalankan dan lampirkan hasil nyata:
```
npm run lint
npm run build
bash security-kit/scripts/audit.sh src
```
Uji manual (atau Playwright jika tersedia) pada viewport HP 390x844 dan desktop 1200x800:
- JS dimatikan + `prefers-reduced-motion: reduce`: semua konten tampil, bottom nav menempel.
- Tidak ada overflow horizontal. Tidak ada error di konsol.
- Uji akses admin: `/admin` tanpa login = 404. Login akun biasa = 404. Admin tanpa 2FA = 404. POST ke `/api/admin/*` tanpa cookie = 404. POST dengan `Origin` domain lain = 404.
- Uji input: judul `<img src=x onerror=alert(1)>` tampil sebagai teks. Link `http://`, `javascript:`, `https://safelinku.com.evil.com`, `https://127.0.0.1` ditolak. File `.exe` yang diganti nama `.png`, SVG, dan gambar 30000x30000 piksel ditolak. 30 login salah dalam semenit kena 429. Judul/deskripsi/tag berisi kata terlarang ditolak.
- Tes RLS: anon tidak bisa membaca draft/admin_users/audit_log, tidak bisa menulis apa pun. User A tidak bisa membaca atau mengubah data user B.

## 8. Cara bertanya
Kalau ragu, tanya satu pertanyaan jelas dengan 2 sampai 3 pilihan dan rekomendasimu. Jangan memborong banyak pertanyaan. Untuk hal yang bisa kamu putuskan sendiri dengan aman (nama file, struktur folder, gaya kode), putuskan dan sebutkan di laporan.

## 9. Format laporan di akhir tiap fase

```
FASE: <nomor dan nama>
RINGKAS (maks 5 kalimat, bahasa sederhana): apa yang berubah
BERHASIL DIUJI: <perintah> -> <hasil singkat>
BELUM DIUJI / GAGAL: <apa dan kenapa>
KEPUTUSAN YANG KUBUAT: <daftar>
BUTUH KEPUTUSAN PEMILIK: <daftar atau "tidak ada">
FILE BERUBAH: <daftar>
LANGKAH BERIKUTNYA: <satu kalimat>
```
Jangan menulis laporan yang lebih panjang dari itu. Jangan mengulang isi prompt ini.

## 10. Mulai sekarang
Langkah pertama: baca dokumen di bagian 1, tulis ringkasan pemahamanmu (maks 10 baris), lalu kerjakan **Fase 1 saja** dan berhenti dengan laporan.

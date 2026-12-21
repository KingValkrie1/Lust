# PROMPT REBUILD: LUST (sebelumnya "Dark Side")

Kamu adalah engineer frontend senior. Tugasmu: membangun ulang website katalog dewasa (18+) yang sekarang bernama "Dark Side" menjadi brand baru "Lust", bertema kelinci, di repo Next.js yang sudah ada. Referensi tampilan dan struktur saat ini ada di:
https://dark-side-avpmj4gfd-valkrie1.vercel.app/design-preview?screen=games

Baca seluruh prompt ini sampai habis sebelum mengubah file apa pun. Kerjakan bertahap sesuai bagian "Urutan kerja" di bawah, dan berhenti di setiap checkpoint untuk melaporkan hasil.

---

## 0. ATURAN TETAP (wajib, tidak boleh dilanggar)

### Aturan #1: konten tampil penuh tanpa animasi
- Semua konten halaman harus terlihat penuh TANPA animasi. Animasi hanya tambahan di atas konten yang sudah terlihat, bukan syarat agar konten muncul.
- CSS awal (state default) dilarang menyembunyikan apa pun: tidak boleh ada `opacity: 0`, `visibility: hidden`, `translate`, `scale`, atau `clip-path` pada state default. Keadaan awal animasi masuk harus dibuat lewat `@keyframes` dengan `animation-fill-mode: backwards` atau lewat class yang ditambahkan JavaScript SETELAH hydrate, bukan lewat CSS dasar.
- Pembungkus halaman dan layout dilarang memakai `transform`, `filter`, `will-change`, `perspective`, atau `contain`, karena itu merusak elemen `position: fixed` seperti bottom nav.
- Sebelum menyatakan tugas selesai, buka setiap halaman dengan JavaScript animasi dimatikan dan `prefers-reduced-motion: reduce` aktif. Semua konten harus tetap tampil dan bottom nav harus menempel di bawah layar. Kalau tidak lulus, tugas belum selesai.
- Tambahkan blok global ini di CSS: `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }`

### Aturan lain
1. JANGAN sentuh database, skema Supabase, atau file migrasi. Semua data memakai data contoh (mock) lokal di `src/lib/mock/`. Migrasi 0012 dan 0013 sudah ada dan belum dijalankan, biarkan apa adanya.
2. Kerja di branch baru `rebrand-lust`. Jangan commit langsung ke `main`. Commit kecil per fase, pesan commit bahasa Inggris singkat.
3. Jangan hapus fitur yang sudah ada: halaman Request (`/request`), admin requests, halaman Manga (`/manga`), dan menu hamburger. Rebrand hanya mengganti nama, warna, tipografi, dan tampilan. Rute dan fungsi tetap.
4. Manga TIDAK dibaca di website. Halaman manga hanya katalog dan tombol download lewat link safelinku yang diisi admin. Jangan buat reader atau daftar chapter.
5. Jangan masukkan gambar eksplisit ke repo. Semua cover, thumbnail, dan hero memakai placeholder: gradient berlapis warna brand plus label "SAMPLE". Jangan pakai gambar berhak cipta atau karakter berlisensi.
6. Jangan install dependensi baru kecuali benar-benar perlu. Lingkungan kerja adalah Ubuntu proot-distro di Termux dengan RAM terbatas: hindari library animasi berat (tanpa three.js, tanpa GSAP). Pakai CSS animation dan `IntersectionObserver` bawaan browser.
7. Jalankan `npm run lint` dan `npm run build` di akhir setiap fase. Perbaiki semua error tipe dan lint sebelum lanjut.
8. Bug yang masih terbuka: halaman Manga di production hanya menampilkan skeleton gelap kosong di mode HP biasa, tapi normal di "Situs desktop". Selama rebrand, cari penyebabnya (curiga: media query, `100vh`/`dvh`, state hydrate yang menahan skeleton, atau `transform` di layout) dan perbaiki sesuai Aturan #1. Catat temuanmu di laporan.

---

## 1. Brand

- Nama: **Lust**. Ganti semua kemunculan "Dark Side", "DS", dan "dark-side" di UI, metadata, `<title>`, `manifest`, dan teks alt.
- Tagline utama: "Koleksi after dark." Tagline cadangan untuk hero: "Tonton. Baca. Main."
- Nada teks: singkat, sedikit nakal, tidak vulgar. Microcopy contoh:
  - Hasil kosong: "Hop~ belum ada hasil."
  - Age gate: "Konfirmasi umur dulu ya."
  - Loading: "Sebentar, lagi digali dari sarangnya."
- Bahasa antarmuka: Inggris untuk label navigasi dan kategori (seperti sekarang), microcopy kosong/error boleh Indonesia. Pilih satu per komponen, jangan campur dalam satu kalimat.

### Logo
- Wordmark "LUST" huruf kapital, serif tipis, letter-spacing 0.3em.
- Huruf "U" digambar sebagai dua telinga kelinci menghadap atas (SVG inline, `currentColor`).
- Ikon kecil (favicon, avatar, tombol): dua telinga kelinci saja, viewBox 32x32.
- Buat tiga file SVG di `public/brand/`: `lust-wordmark.svg`, `lust-ears.svg`, `lust-ears-mono.svg`.
- Buat favicon 32x32 dan 192x192 dari `lust-ears.svg` pada latar `#0D0B10`.
- Jangan buat maskot karakter manusia gaya chibi atau yang terkesan anak-anak. Kalau butuh ilustrasi pendukung, pakai siluet kelinci (bukan karakter) atau elemen bulan sabit.

---

## 2. Design tokens

Gabungkan palet emas yang sudah dipilih sebelumnya dengan aksen crimson brand baru. Definisikan sebagai CSS variables di `:root` pada `src/app/globals.css` dan petakan ke `tailwind.config` bila Tailwind dipakai.

```
--bg-0: #0D0B10;        /* latar utama */
--bg-1: #15111A;        /* permukaan kartu */
--bg-2: #1E1824;        /* permukaan terangkat, input */
--line: #2A2231;        /* border tipis */
--text-0: #F5EFE9;      /* teks utama */
--text-1: #B9AFC0;      /* teks sekunder */
--text-2: #7C7285;      /* teks redup */
--crimson: #C2185B;     /* aksi utama, link aktif */
--crimson-hi: #E0306F;  /* hover */
--wine: #7A1033;        /* gradient gelap, badge */
--gold-brown: #603E1E;  /* aksen emas gelap */
--gold-pale: #F1D9A8;   /* teks emas, border emas */
--gold-glow: #FFC34D;   /* sorotan, shine, glow */
--success: #4CAF7A;
--danger: #E5484D;
```

- Kontras: teks utama di atas `--bg-0` minimal rasio 7:1. Teks sekunder minimal 4.5:1.
- Border radius: kartu 14px, tombol 10px, badge 6px, input 10px.
- Spasi: skala 4px (4, 8, 12, 16, 24, 32, 48).
- Bayangan: hanya satu, `0 8px 24px rgba(0,0,0,0.45)` untuk kartu yang terangkat.
- Efek emas (shine sweep, teks emas, border bercahaya) dipakai HANYA untuk: logo, badge POPULAR, tombol utama di hero, judul section aktif. Jangan dipakai di semua tempat.

### Tipografi
- Judul: Cormorant Garamond (600) via `next/font/google`, fallback `Georgia, serif`.
- Isi dan UI: Inter (400, 500, 600) via `next/font/google`, fallback `system-ui, sans-serif`.
- Skala (mobile / desktop): H1 32/48px, H2 24/32px, H3 18/22px, body 15/16px, caption 12/13px. Line-height body 1.55, judul 1.15.
- Label kecil (eyebrow seperti "ADULT GAME LIBRARY · 18+"): Inter 600, 11px, uppercase, letter-spacing 0.14em, warna `--gold-pale`.
- Set `font-display: swap` dan pakai `next/font` agar tidak ada layout shift.

---

## 3. Kerangka global (semua halaman)

### 3.1 Header (atas, sticky)
- Kiri: tombol hamburger (ikon 3 garis, 44x44px area sentuh), lalu logo ikon telinga + wordmark LUST + badge "18+" kecil (crimson, teks putih, radius 6px).
- Tengah (desktop saja): navigasi Home, Videos, Games, Manga, Tags. Item aktif: teks `--text-0` dengan garis bawah 2px `--crimson`.
- Kanan: kolom pencarian (placeholder "Search videos and games") dan tombol Profile. Di HP, pencarian jadi ikon yang membuka input melebar di bawah header.
- Latar header `--bg-0` dengan alpha 0.92 dan `backdrop-filter: blur(8px)`. Karena Aturan #1 melarang `filter` di pembungkus layout, taruh `backdrop-filter` HANYA pada elemen header itu sendiri, bukan pada wrapper halaman.
- Tinggi 56px (HP), 64px (desktop). `position: sticky; top: 0; z-index: 40`.

### 3.2 Drawer hamburger
Muncul dari kiri, lebar 82% layar (maks 320px), overlay hitam alpha 0.6. Isi menu, berurutan:
1. Trending
2. Top rankings
3. Genres & tags
4. Saved videos
5. Viewed history
6. Download history
7. Notifications
8. Request (rute `/request`)
9. Profile & settings

Tutup dengan: tombol X, ketuk overlay, tombol Esc. Fokus pindah ke drawer saat dibuka dan kembali ke hamburger saat ditutup. Body tidak boleh scroll saat drawer terbuka (pakai class pada `<body>`, bukan transform di wrapper).

### 3.3 Bottom navigation (HP)
- `position: fixed; bottom: 0; left: 0; right: 0; z-index: 50`. Tinggi 60px plus `env(safe-area-inset-bottom)`.
- Item berurutan: Home, Videos, Manga, Games, Profile. Ikon outline 22px plus label 11px.
- Item aktif: ikon dan label `--crimson-hi`, titik 4px di atas ikon.
- Tambah `padding-bottom` di konten utama sebesar tinggi bottom nav agar konten terakhir tidak tertutup.
- Sembunyikan di layar >= 1024px.
- Bottom nav tidak boleh berada di dalam elemen yang punya `transform`, `filter`, `will-change`, `perspective`, atau `contain`. Uji di Chrome HP mode biasa, bukan hanya mode desktop.

### 3.4 Age gate
- Modal tengah layar muncul pada kunjungan pertama. Isi persis:
  - Badge "18+"
  - Eyebrow: "LUST · ADULT ANIME & GAMES"
  - Judul: "Are you 18 or older?"
  - Teks: "This site is for adults. Confirm your age to view the catalog. You can browse without creating an account."
  - Dua tombol: "I am 18 or older" (utama, crimson) dan "I am under 18" (sekunder, outline).
- "I am 18 or older": simpan `lust_age_ok=1` di `localStorage` dengan `try/catch`, tutup modal.
- "I am under 18": arahkan ke `https://www.google.com`.
- Konten katalog di belakang modal harus sudah ada di HTML (server-render) dan tidak diblur lewat `filter` di wrapper. Kalau mau efek buram, pakai overlay dengan `backdrop-filter` pada overlay itu sendiri.
- Kalau `localStorage` gagal (mode privat), modal tampil lagi tiap kunjungan, tidak crash.
- Modal tidak boleh menjadi syarat render konten (Aturan #1): kalau JS mati, konten tetap terlihat dan modal tidak muncul.

---

## 4. Halaman dan layar

Pertahankan rute yang sudah ada. Halaman pratinjau desain tetap di `/design-preview?screen=<nama>` dengan nilai `home`, `videos`, `games`, `game`, `tags`, `profile`, dan tambah `manga` serta `request`. Rute produksi: `/`, `/videos`, `/games`, `/games/[slug]`, `/manga`, `/tags`, `/profile`, `/request`.

### 4.1 Home (`screen=home`)
1. **Hero carousel**: 5 slide, tinggi 56vw di HP (min 220px, maks 420px), 420px di desktop. Setiap slide: latar placeholder gradient (crimson ke wine ke `--bg-0`), badge "SAMPLE" kiri atas, chip genre + tahun, judul H2 (Cormorant), deskripsi maks 2 baris (`line-clamp: 2`), tombol "Explore ↗".
   - Slide contoh: "After Dark Arcade" (Adventure, 2026), "Hollow Tide" (Adventure, 2026), "Iron & Ember" (Strategy, 2026), "Dustline" (Action RPG, 2026), "Midnight Save Point" (Role-playing, 2026).
   - Geser horizontal dengan `scroll-snap-type: x mandatory`, tanpa library. Indikator titik di bawah. Autoplay 6 detik, berhenti saat disentuh atau saat `prefers-reduced-motion`. Slide pertama harus terlihat penuh tanpa JS.
2. **Section "Trending"**: baris kartu video, scroll horizontal, 6 kartu.
3. **Section "Top rankings"**: daftar bernomor 1-10, angka besar emas di kiri kartu.
4. **Section "Games"**: grid 2 kolom HP, 4 kolom desktop, 8 kartu, tombol "See all" menuju `/games`.
5. **Section "Manga"**: baris kartu cover tegak, 6 kartu.
Setiap section punya eyebrow, judul H2, dan tautan "See all".

### 4.2 Games (`screen=games`)
Struktur ini meniru halaman referensi, pertahankan:
- Eyebrow: "ADULT GAME LIBRARY · 18+"
- H1: "Games"
- Teks hasil: "82 results · 82 games total" (angka dari data)
- Filter bar: select genre (opsi: All genres, Visual novel, Fantasy RPG, Simulation, Adventure), select urutan (opsi: Most downloaded, Latest), tombol "Apply" (crimson). Di HP, filter bar scroll horizontal atau tersusun 2 baris; tombol Apply selalu terlihat.
- Grid kartu: 2 kolom di HP, 3 di tablet (>= 768px), 4 di desktop (>= 1100px). 36 item per halaman.
- Isi kartu: rasio gambar 3:4 (placeholder gradient + label SAMPLE), badge "POPULAR" (emas) untuk 3 teratas, judul tebal 1 baris (`text-overflow: ellipsis`), baris meta "Visual novel · PC · Demo", baris unduhan "8.4K downloads" dengan ikon unduh kecil.
- Data contoh: "Adult game 01" sampai "Adult game 82", genre bergilir (Visual novel, Fantasy RPG, Simulation, Adventure), unduhan turun dari 8.4K dengan selisih 0.3K per item lalu berulang tiap 20 item. Taruh di `src/lib/mock/games.ts`.
- Pagination: Previous, 1, 2, 3, Next, plus teks "36 per page". Query string: `page`, `q`, `category`, `sort` (`popular` atau `latest`). Nilai default `page=1`, `sort=popular`. Filter dan pagination harus bekerja dari URL (bisa di-bookmark), dan tetap berfungsi tanpa JS lewat form GET biasa.
- State kosong: "Hop~ belum ada hasil." plus tombol "Reset filters".
- State loading: skeleton 12 kartu dengan warna `--bg-1`. Skeleton hanya tampil saat data benar-benar memuat. Jangan menahan skeleton menunggu hydrate (lihat bug Manga).

### 4.3 Game detail (`screen=game&game=preview-game-N`, produksi `/games/[slug]`)
- Hero: gambar placeholder lebar penuh (rasio 16:9 HP, 21:9 desktop), gradient gelap di bawah, judul H1, chip genre/platform/versi, badge "SAMPLE".
- Baris aksi: tombol "Download" (utama, emas), "Save" (ikon bookmark), "Share" (salin tautan).
- Panel info: Developer, Release, Genre, Platform, Version, Size, Language, Downloads. Dua kolom label/nilai.
- Deskripsi: paragraf dengan "Read more" (`<details>`, tanpa JS).
- Tab: Overview, Screenshots, Downloads, Comments. Implementasikan sebagai anchor + section yang SEMUA tampil di HTML (jangan `display:none` untuk tab tak aktif tanpa JS). Dengan JS, tab hanya menggulir ke section.
- Screenshots: carousel 4 placeholder.
- Related games: grid 4 kartu.
- Efek emas: judul section aktif dan tombol Download memakai shine sweep.
- Kode saat ini ada di `src/app/design-preview/game-detail-experience.tsx`. Refaktor di tempat itu, jangan buat file duplikat.

### 4.4 Videos (`screen=videos`)
- Eyebrow "ADULT VIDEO LIBRARY · 18+", H1 "Videos".
- Filter: genre, urutan (Most viewed, Latest), durasi (Any, < 10 min, 10-30 min, > 30 min), Apply.
- Kartu 16:9: durasi di pojok kanan bawah, badge "NEW" (< 7 hari), judul 2 baris, meta "12K views · 3 days ago".
- Grid 1 kolom (< 480px), 2 kolom (>= 480px), 3 kolom (>= 900px), 4 kolom (>= 1200px). 24 per halaman.
- Tombol Save di pojok kartu (ikon bookmark, area sentuh 44px).

### 4.5 Manga (`/manga`, `screen=manga`)
- Eyebrow "ADULT MANGA LIBRARY · 18+", H1 "Manga".
- Kartu cover tegak 2:3, judul, penulis, status (Ongoing/Completed), jumlah chapter sebagai teks informasi saja.
- Tombol "Download" membuka link safelinku di tab baru (`rel="noopener noreferrer"`). Tanpa reader. Tanpa daftar chapter.
- Wajib: halaman ini harus tampil benar di Chrome HP mode biasa. Ini sekaligus perbaikan bug skeleton kosong. Langkah debug: matikan semua animasi, uji dengan JS dimatikan, periksa unit `100vh`, media query, dan wrapper yang memakai transform. Tulis penyebab ketemu di laporan.

### 4.6 Tags (`screen=tags`)
- H1 "Genres & tags". Search kecil untuk menyaring tag.
- Chip tag berurutan abjad, dikelompokkan per huruf awal. Tiap chip menampilkan jumlah item. Ketuk chip menuju `/games?category=<tag>`.

### 4.7 Request (`/request`)
- Pertahankan fungsi form yang sudah ada. Ubah hanya tampilan agar sesuai token baru.
- Judul "Request a title", kolom: Title, Type (Anime/Game/Manga), Link referensi (opsional), Catatan. Tombol "Send request".
- Pesan sukses: "Hop! Request terkirim." Pesan error di bawah kolom terkait.

### 4.8 Profile (`screen=profile`)
- Avatar placeholder (ikon telinga), nama tamu "Guest", tombol "Sign in".
- Daftar: Saved videos, Viewed history, Download history, Notifications, Settings. Setiap item punya ikon, label, dan chevron.
- Tanpa akun pun halaman harus tampil (kondisi tamu), sesuai teks "You can browse without creating an account."

---

## 5. Komponen reusable

Buat di `src/components/ui/` dan pakai ulang, jangan salin-tempel:
`Badge`, `Button` (varian: primary, secondary, ghost, gold), `Chip`, `Card` (varian game, video, manga), `SectionHeader`, `FilterBar`, `Pagination`, `Skeleton`, `EmptyState`, `Modal`, `Drawer`, `AgeGate`, `HeroCarousel`, `RankList`, `Tabs`.

Aturan komponen:
- Area sentuh minimal 44x44px.
- Fokus terlihat: outline 2px `--gold-glow` dengan offset 2px.
- Hover hanya untuk perangkat yang mendukungnya: bungkus dengan `@media (hover: hover)`.
- Setiap `Card` menerima prop `href`, `title`, `meta`, `badge?`, `image?`. Kalau `image` kosong, tampilkan placeholder gradient.
- Semua gambar punya `width`, `height` atau `aspect-ratio` agar tidak ada layout shift.

---

## 6. Animasi (hanya tambahan)

Semua animasi tunduk pada Aturan #1. Konten sudah terlihat; animasi hanya mempercantik.

- Shine sweep emas: pseudo-element `::after` pada tombol utama dan badge POPULAR, gradient diagonal `--gold-pale` ke transparan, bergerak kiri ke kanan 1.4 detik sekali tiap 6 detik. Pseudo-element diberi `pointer-events: none` dan `overflow: hidden` pada induknya.
- Kartu: pada hover (perangkat hover) naik 4px dan border berubah ke `--gold-pale` alpha 0.5, durasi 180ms. Transform dipasang pada kartu itu sendiri, bukan wrapper halaman.
- Masuk saat scroll: kartu memudar naik 12px dalam 360ms, dipicu `IntersectionObserver`. Class pemicu ditambah lewat JS; tanpa JS atau tanpa observer, kartu tampil normal. Stagger 40ms antar kartu, maks 8 kartu per batch.
- Hero: transisi slide lewat `scroll-snap`, tanpa library.
- Drawer: geser 220ms `ease-out`. Overlay memudar 160ms.
- Skeleton: shimmer horizontal 1.6 detik, mati saat reduced-motion.
- Logo: telinga kelinci bergerak naik-turun 2px, 3 detik sekali, hanya di header, dan mati saat reduced-motion.
- Larang animasi yang memicu layout (`width`, `height`, `top`, `left`). Pakai `transform` dan `opacity` pada elemen individual.

---

## 7. Teknis

- Server Components secara default. Tandai `"use client"` hanya untuk: Drawer, AgeGate, HeroCarousel, FilterBar interaktif, Tabs.
- Filter dan pagination dibaca dari `searchParams` di server agar bisa di-render ulang tanpa JS.
- Metadata per halaman: `title` format "<Halaman> | Lust", `description` singkat, `robots: noindex` pada `/design-preview`. Tambah `<meta name="rating" content="adult">` dan header `RTA-5042-1996-1400-1577-RTA` pada layout (label rating situs dewasa).
- `viewport`: `width=device-width, initial-scale=1, viewport-fit=cover`. Pakai `dvh` bukan `vh` untuk tinggi layar penuh.
- Aksesibilitas: landmark (`header`, `nav`, `main`, `footer`), `aria-label` pada tombol ikon, `aria-current="page"` pada nav aktif, urutan heading benar (satu H1 per halaman), `alt` pada semua gambar, fokus terkunci di dalam Modal dan Drawer.
- Performa: gambar placeholder berupa CSS gradient (tanpa file), `loading="lazy"` untuk gambar nyata nanti, tidak ada JS di atas 90 KB gzip per rute.
- Footer: tautan Terms, Privacy, 2257/Compliance (halaman statis kosong boleh), Contact, dan teks "© 2026 Lust. Adults only (18+)."

---

## 8. Urutan kerja (berhenti di tiap checkpoint)

**Fase 1: fondasi.** Buat branch `rebrand-lust`. Pasang token CSS, font, util reduced-motion, logo SVG, favicon. Ganti semua nama "Dark Side" menjadi "Lust". Jalankan lint dan build.
> Checkpoint 1: tampilkan daftar file yang berubah dan tangkapan teks hasil build.

**Fase 2: kerangka.** Header, Drawer, Bottom nav, AgeGate, footer. Uji Aturan #1 pada kerangka ini.
> Checkpoint 2: konfirmasi bottom nav menempel di bawah di HP mode biasa dengan JS dimatikan.

**Fase 3: komponen UI.** Semua komponen di bagian 5, dengan halaman contoh `/design-preview?screen=components` yang menampilkan semuanya.
> Checkpoint 3: daftar komponen dan prop-nya.

**Fase 4: halaman.** Urutan: Games, Game detail, Home, Videos, Tags, Profile, Request, Manga (sekaligus debug bug skeleton).
> Checkpoint 4: per halaman, laporkan lulus/tidak uji "JS mati + reduced-motion".

**Fase 5: animasi.** Terapkan bagian 6 satu per satu. Setelah masing-masing, ulangi uji Aturan #1.
> Checkpoint 5: konfirmasi tidak ada `opacity:0` atau `visibility:hidden` di CSS dasar (jalankan `grep -rn "opacity: 0\|opacity:0\|visibility: hidden\|visibility:hidden" src`) dan jelaskan tiap temuan.

**Fase 6: penutup.** Audit aksesibilitas, hapus kode mati, pastikan `npm run lint` dan `npm run build` bersih, push branch.

---

## 9. Kriteria selesai (semua harus benar)

- [ ] Tidak ada teks "Dark Side" atau "DS" tersisa di UI, metadata, atau aset (`grep -rni "dark side\|dark-side" src public` hanya boleh menemukan nama folder/repo).
- [ ] Setiap halaman tampil penuh dengan JS dimatikan dan reduced-motion aktif.
- [ ] Bottom nav menempel di bawah di Chrome HP mode biasa maupun mode desktop.
- [ ] Halaman Manga tampil normal di Chrome HP mode biasa.
- [ ] Filter dan pagination Games bekerja lewat URL.
- [ ] Age gate muncul sekali, ingat pilihan, dan tidak merusak konten kalau gagal.
- [ ] Lighthouse mobile: Accessibility >= 95, Best Practices >= 95.
- [ ] Tidak ada perubahan pada database atau file migrasi.
- [ ] Tidak ada gambar eksplisit atau berhak cipta di repo.
- [ ] `npm run lint` dan `npm run build` lulus tanpa error.

## 10. Format laporan akhir

Laporkan dalam urutan ini, singkat dan faktual:
1. Ringkasan perubahan per fase (maks 3 baris tiap fase).
2. Daftar file baru dan file yang diubah.
3. Hasil uji Aturan #1 per halaman (lulus/tidak, dan kenapa).
4. Penyebab dan perbaikan bug skeleton Manga.
5. Hal yang belum dikerjakan atau butuh keputusan saya.
Jangan klaim sesuatu sudah berfungsi kalau belum dijalankan atau diuji.

## 11. Keamanan (wajib, prioritas tinggi)

Keamanan diutamakan di atas kecepatan dan tampilan. Baca `AGENTS.md` (bagian Keamanan) dan `docs/SECURITY.md` sebelum mengerjakan Fase 1, lalu patuhi di setiap fase. Ringkasnya:

- Tidak ada rahasia di kode, di `NEXT_PUBLIC_*`, atau di git. Service role key hanya di server.
- RLS aktif di semua tabel; otorisasi admin diperiksa di server; validasi input dengan skema (zod).
- URL dari admin atau user hanya `https:`, tautan keluar memakai `rel="noopener noreferrer"`, tanpa `dangerouslySetInnerHTML` untuk data user atau admin.
- Header keamanan (CSP, HSTS, Referrer-Policy, Permissions-Policy), rate limit, dan `/design-preview` noindex.
- Password mengikuti `docs/AUTH.md`.
- Tidak boleh ada konten, data contoh, atau maskot yang menampilkan anak di bawah umur, termasuk karakter yang digambarkan seperti anak-anak.
- Tambahkan ke laporan akhir: daftar celah yang ditemukan atau belum ditutup, dan hasil checklist di akhir `docs/SECURITY.md`.

## 12. Halaman admin

Bangun halaman admin sesuai `docs/ADMIN.md` (acuan visual dan alur: `prototype/admin.html`, screenshot di `docs/screenshots/admin-*.png`). Pemilik bukan programmer, jadi tambah/ubah konten, upload thumbnail, dan pasang link semuanya harus bisa lewat web. Kerjakan setelah semua halaman publik selesai, per tahap di bagian 8 dokumen itu. Jangan menjalankan migrasi database tanpa persetujuan pemilik. Aturan Tetap #1 berlaku di admin juga.

## 13. Pengerasan keamanan

Terapkan `docs/HARDENING.md` dan pasang `security-kit/` sebelum situs dipublikasikan. Keamanan mengalahkan kecepatan dan tampilan. Jangan meminta atau menyentuh rahasia (kunci, token, .env). Laporkan celah yang belum tertutup.

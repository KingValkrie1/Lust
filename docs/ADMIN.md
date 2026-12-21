# Halaman Admin Lust (spesifikasi untuk AI coding)

Pemilik situs **bukan programmer**. Tujuan halaman admin: semua kerja rutin (tambah game/video/manga, upload thumbnail, pasang link, tandai link rusak, kelola request) dilakukan lewat web, tanpa membuka kode.

Prototype yang sudah jalan dan bisa dicoba: `prototype/admin.html` (data demo tersimpan di browser). Jalankan `cd prototype && python3 -m http.server 8000`, buka `/admin.html`. Screenshot: `docs/screenshots/admin-*.png`.

Baca juga `AGENTS.md` (Aturan Tetap #1 berlaku di admin juga), `docs/SECURITY.md`, `docs/AUTH.md`. Skema database usulan: `docs/admin-schema.sql` (USULAN, jangan dijalankan buta, bandingkan dulu dengan migrasi 0012 dan 0013).

## 1. Prinsip

1. Bahasa Indonesia sederhana. Label tombol berupa kata kerja jelas ("Simpan", "Tayangkan", "Ke sampah"). Tanpa istilah teknis seperti slug, payload, RLS.
2. Mobile dulu. Pemilik bekerja dari HP. Target tap minimal 44px, tidak ada scroll horizontal, tombol Simpan menempel di bawah layar.
3. Tidak ada aksi merusak tanpa jalan kembali. Hapus = ke sampah 30 hari, bisa dipulihkan. Hapus permanen minta konfirmasi lewat dialog.
4. Setiap isian yang salah diberi pesan merah di bawahnya yang menjelaskan cara memperbaiki, bukan kode error.
5. Admin butuh JavaScript, tapi tanpa JS tetap tampil pesan jelas (bukan halaman kosong).
6. Tanpa animasi dekoratif. Aturan Tetap #1 tetap berlaku: konten selalu terlihat tanpa animasi, dan cek dengan `prefers-reduced-motion: reduce`.

## 2. Akses dan keamanan

- Route `/admin` (grup `src/app/admin/...`). Semua halaman dan semua API admin dicek di **server** (middleware + cek ulang di tiap route handler / server action). Menyembunyikan tombol di UI bukan keamanan.
- Hanya pengguna yang ada di tabel `admin_users` yang boleh masuk. Pengguna biasa dapat 404 (bukan 403) agar `/admin` tidak terlihat ada.
- Login ikut `docs/AUTH.md` (password kuat, rate limit). **Admin wajib 2FA (TOTP)**. Sesi admin maksimal 12 jam, tombol "Keluar dari semua perangkat".
- Halaman admin: `noindex`, `Cache-Control: no-store`, tidak masuk sitemap, tidak ada tracker pihak ketiga.
- Rate limit semua endpoint tulis admin. Validasi semua input dengan zod di server. Jangan percaya data dari klien.
- Jangan pernah render input pengguna dengan `dangerouslySetInnerHTML`. Link dari request pengunjung hanya jadi `<a>` jika `https:`, selain itu tampil sebagai teks.
- Setiap perubahan ditulis ke `audit_log` (siapa, kapan, apa). Tab Riwayat membacanya.
- Service role key Supabase hanya di server (env), tidak pernah dikirim ke browser.

## 3. Tab dan fitur

Navigasi tab bisa digeser horizontal di HP. Badge angka merah di Request dan Laporan link = jumlah yang belum ditangani.

| Tab | Isi |
|---|---|
| Ringkasan | Hitungan Tayang / Draft / Terjadwal / Total (bisa diklik, langsung memfilter Konten). Tombol "+ Tambah konten". Kartu "Perlu perhatian": request baru, laporan link, judul tayang tanpa thumbnail, judul dengan link yang belum dicek lebih dari 30 hari. Lima aktivitas terakhir. |
| Konten | Daftar padat (thumbnail kecil 48x64, atau 80x45 untuk video). Cari judul/tag, filter jenis dan status (Tayang, Draft, Terjadwal, Sampah). Aksi per baris: Edit, Duplikat (jadi draft), Hapus (ke sampah). Aksi massal: Tayangkan, Jadikan draft, Ke sampah, Pulihkan, Hapus permanen. Massal "Tayangkan" melewati judul tanpa link atau tanpa konfirmasi 18+ dan memberi tahu berapa yang dilewati. |
| Tambah / Edit | Lihat bagian 4. |
| Request | Request dari pengunjung: Baru / Selesai / Ditolak. "Buat konten" membuka form dengan judul dan jenis terisi, dan menandai request selesai saat disimpan. |
| Laporan link | Laporan "Link mati / File rusak / Salah judul", digabung per judul dan alasan (dengan jumlah). Aksi: Perbaiki link (buka Edit), Tandai selesai, Abaikan. |
| Tag | Tambah, cari, urutkan (A-Z / paling banyak dipakai), filter (unggulan / disembunyikan / tidak terpakai). Per tag: Unggulkan, Sembunyikan dari daftar publik, Ubah nama (nama sudah ada = digabung), Hapus, klik jumlah judul untuk melihat judulnya. Pilih banyak tag: Gabungkan jadi satu nama, Unggulkan, Sembunyikan, Hapus, dan "Bersihkan tag yang tidak terpakai". Semua bisa Diurungkan. Di Konten: aksi massal "Tambah tag" dan "Lepas tag". Nama tag juga dicek terhadap kata terlarang. Skema: tambahkan kolom `featured boolean` dan `hidden boolean` di tabel `tags`; penggabungan dilakukan dalam satu transaksi (pindahkan `content_tags`, hapus tag lama). |
| Data | Ekspor JSON (semua konten termasuk gambar), Ekspor CSV, Impor JSON dengan pratinjau dan validasi, Atur ulang data demo (prototype saja). |
| Riwayat | Log aktivitas. Di versi asli: baca dari `audit_log`, tidak bisa diubah. |
| Pengaturan | Nama situs, pengumuman di atas situs (on/off), mode perawatan, daftar domain link yang diizinkan, daftar kata pemblokir. |

CSV: sel yang diawali `= + - @` wajib diberi awalan `'` supaya tidak dieksekusi sebagai rumus saat dibuka di Excel/Sheets.

## 3b. Fitur dashboard dan keamanan tambahan (sudah ada di prototype)

- **Pemeriksaan konten** di Ringkasan: link belum dicek lebih dari 30 hari, tayang tanpa thumbnail, judul/deskripsi/tag terkena kata terlarang, link ganda antar konten. Tiap baris membuka Konten dengan filter yang sesuai. Di versi asli, jalankan pemeriksaan ulang kata terlarang setiap kali daftar kata diubah.
- **Pengingat cadangan**: peringatan kuning jika belum pernah ekspor atau lebih dari 7 hari. **Peringatan PIN/2FA** jika admin belum dikunci.
- **Komposisi** per jenis dan **indikator penyimpanan** (versi asli: pemakaian bucket `covers` dan kuota database).
- **Tarik** (takedown cepat) di baris konten tayang: satu tekan jadi draft, tercatat di log. Untuk permintaan penghapusan yang mendesak.
- **Urungkan** selama 9 detik setelah hapus, tarik, aksi massal. Di versi asli: soft delete dan status sebelumnya disimpan, bukan snapshot memori.
- **Tandai link sudah dicek** secara massal.
- **Tab Keamanan**: status keamanan, PIN kunci (PBKDF2-SHA256 150.000 putaran, garam acak, hash saja yang disimpan, tunda makin lama setelah 3 kali salah), kunci otomatis saat tidak aktif (5/15/30 menit), tombol Kunci, pembuat password acak (`crypto.getRandomValues`, tanpa modulo bias) dengan meter kekuatan, dan tombol **Darurat: tarik semua konten** (harus mengetik TARIK, bisa diurungkan).
- Saat terkunci, isi halaman disembunyikan (bukan hanya ditutup overlay).

Catatan: PIN di prototype hanya pengaman tambahan di satu browser dan bisa dilewati oleh orang yang menguasai browser itu. Versi asli wajib memakai login server, 2FA, sesi dengan masa berlaku, dan rate limit di server. Kunci otomatis di versi asli = sesi habis dan wajib login ulang.

## 4. Form Tambah / Edit

Dua kolom di desktop (kiri: isian, kanan: gambar, status, konfirmasi), satu kolom di HP. Tombol Simpan menempel di bawah.

| Isian | Aturan |
|---|---|
| Jenis | Game / Video / Manga. Mengubah jenis mengganti isian "Info tambahan" dan saran rasio thumbnail. |
| Judul | Wajib, maks 120 karakter. |
| Slug | Otomatis dari judul, unik (tambah `-2`, `-3` jika bentrok). Tidak ditampilkan ke pemilik. |
| Genre | Wajib, pilih dari daftar. |
| Deskripsi | Maks 4000 karakter, teks biasa (bukan HTML). |
| Tag | Chip. Ketik lalu Enter. Saran dari tag yang sudah ada. Maks 12, tiap tag maks 30 karakter. |
| Info tambahan | Game: developer, tahun, platform, versi, ukuran file, bahasa. Video: studio, tahun, durasi, bahasa. Manga: penulis, tahun, jumlah chapter (hanya info), status Ongoing/Completed. |
| Link download | Satu atau lebih. Tiap link: nama (maks 40), alamat. Bisa naik/turun urutan, hapus, "Tandai sudah dicek" (mengisi tanggal cek terakhir). |
| Checksum SHA-256 | Opsional, 64 karakter hex. |
| Thumbnail | Bagian 5. |
| Screenshot | Opsional, maks 6, lebar maks 800px. |
| Status | Draft / Tayang sekarang / Terjadwal (tanggal dan jam harus di masa depan). |
| Konfirmasi 18+ | Wajib dicentang: semua karakter dan orang berusia 18+ dan pemilik berhak membagikan link. |

### Validasi (server wajib mengulang semuanya)

- Judul wajib. Genre wajib. Konfirmasi 18+ wajib.
- Status Tayang/Terjadwal wajib punya minimal 1 link.
- Link wajib `https://`. Domain harus ada di daftar izin (default `safelinku.com`, subdomain ikut diizinkan). Daftar kosong = semua https boleh. Tolak `javascript:`, `data:`, `http:`, dan alamat IP lokal/privat (cegah SSRF jika suatu saat server mengakses link).
- Checksum, jika diisi, harus 64 hex.
- Terjadwal wajib tanggal masa depan.
- **Penjaga konten di bawah umur**: judul, deskripsi, dan tag dicek terhadap daftar kata (misal loli, shota, underage, bawah umur, bocah, child, dst, bisa diedit di Pengaturan). Jika cocok, simpan DITOLAK dengan pesan yang jelas. Ini hanya alat bantu, bukan pengganti pemeriksaan manual. Konten yang menggambarkan karakter anak-anak atau tampak seperti anak-anak dilarang sepenuhnya (lihat `docs/SECURITY.md`).
- Peringatan duplikat: judul yang sama (abaikan huruf besar/kecil dan tanda baca) atau link yang sama dengan konten lain. Tampilkan peringatan kuning dengan tombol "Simpan tetap". Tidak memblokir.

## 5. Pipeline thumbnail dan screenshot

Pemilik memilih gambar dari galeri HP atau menarik file ke kotak. Tidak ada kolom URL gambar.

Di klien (kenyamanan, bukan keamanan):
- Hanya JPG, PNG, WebP. Maks 5 MB. Minimal 200x200 piksel.
- Gambar digambar ulang ke canvas, diperkecil (thumbnail lebar maks 480px, screenshot 800px), disimpan WebP kualitas 0.8. Ini otomatis membuang EXIF (lokasi GPS, kamera).
- Pesan galat jelas: "Gambar terlalu kecil. Minimal 200 x 200 piksel."

Di server (wajib, ini yang menentukan):
- Upload lewat route handler admin saja (atau signed upload URL yang dibuat setelah cek admin).
- Cek **magic bytes** file, bukan ekstensi atau `Content-Type` dari klien. Tolak SVG, GIF, HTML, dan semua yang bukan JPEG/PNG/WebP.
- Re-encode dengan `sharp` (resize, strip metadata, output WebP). Jangan simpan file asli.
- Nama file acak (UUID). Jangan pakai nama dari pengguna.
- Simpan di bucket Supabase Storage `covers`. Publik hanya baca. Tulis/hapus hanya admin.
- Batas ukuran dan jumlah dicek ulang di server.
- Saat konten dihapus permanen, hapus juga file gambarnya.

Rasio saran: game dan manga 3:4 (tegak), video 16:9 (lebar). Di daftar admin gambar ditampilkan kecil (lihat aturan tata letak di `AGENTS.md`).

## 6. Link

- Pengunjung tidak melihat URL asli jika memakai pengalihan `/go/[id]` (opsional): server mencatat klik, mengecek status item masih tayang, lalu redirect 302 ke link. Jika dipakai, `/go/[id]` harus mengabaikan parameter dari klien dan hanya mengarah ke URL yang tersimpan.
- Semua link keluar memakai `rel="noopener noreferrer"` dan `target="_blank"`.
- "Terakhir dicek" per link; tab Ringkasan memberi tahu link yang lebih dari 30 hari belum dicek.
- Laporan link dari pengunjung: endpoint publik dengan rate limit dan captcha ringan atau honeypot, disimpan di `link_reports`. Laporan ganda digabung (item + alasan) dengan hitungan.

## 7. Hapus, pulihkan, cadangan

- Hapus = set `deleted_at`. Konten di sampah tidak tampil di situs publik. Cron harian menghapus permanen yang lebih dari 30 hari.
- Hapus permanen manual: dialog konfirmasi, tulis ke audit log.
- Simpan otomatis draft form (ke `localStorage` atau draft di DB) setiap beberapa detik agar tidak hilang jika HP mati atau tab tertutup. Tampilkan "Draft tersimpan otomatis".
- Peringatan jika meninggalkan halaman dengan perubahan belum disimpan.

## 8. Tahapan kerja (tiap tahap: lint, build, tes manual, lapor)

1. Skema: bandingkan `docs/admin-schema.sql` dengan migrasi 0012/0013 yang ada. **Jangan jalankan migrasi tanpa persetujuan pemilik.** Tulis migrasi baru terpisah, bukan mengubah yang lama.
2. Gerbang akses: middleware, `admin_users`, 2FA, rate limit, tes bahwa non-admin dapat 404.
3. Daftar Konten + Ringkasan (baca saja).
4. Form Tambah/Edit tanpa gambar, dengan semua validasi di server.
5. Upload thumbnail dan screenshot (pipeline bagian 5).
6. Request, Laporan link, Tag.
7. Data (ekspor/impor), Riwayat, Pengaturan.
8. Uji: tanpa JS, reduced motion, HP 390px, keyboard saja (Tab, Esc menutup dialog), akun non-admin, input berbahaya (`<script>`, `javascript:`, file .exe diganti nama .png).

## 9. Daftar periksa selesai

- [ ] Non-admin tidak bisa membuka `/admin` atau memanggil API admin (dites langsung dengan curl, bukan hanya lewat UI).
- [ ] Semua validasi diulang di server.
- [ ] Upload: file palsu (ekstensi .png tapi isi lain) ditolak. SVG ditolak. EXIF hilang.
- [ ] Link `http://`, `javascript:`, domain di luar daftar ditolak.
- [ ] Kata pemblokir bekerja. Konfirmasi 18+ wajib.
- [ ] Hapus bisa dipulihkan. Audit log terisi.
- [ ] Tidak ada `dangerouslySetInnerHTML` dengan data pengguna.
- [ ] Halaman admin `noindex`, `no-store`.
- [ ] Tanpa JS tampil pesan, bukan layar kosong. Reduced motion aman.
- [ ] Lint dan build lulus. Tidak ada secret di repo.

## 10. Cara pakai untuk pemilik (tutorial singkat)

**Tambah game baru**
1. Buka `/admin`, login, pilih tab **Tambah**.
2. Pilih Jenis, isi Judul, pilih Genre, isi Tag.
3. Di **Thumbnail**, tekan kotak lalu pilih gambar dari galeri.
4. Di **Link download**, tempel link safelinku. Mau mirror? Tekan "+ Tambah link".
5. Centang konfirmasi 18+.
6. Pilih Status: **Draft** kalau belum siap, **Tayang sekarang** kalau sudah, atau **Terjadwal**.
7. Tekan **Simpan**.

**Ada link mati?** Tab **Laporan link** > "Perbaiki link" > ganti link > "Tandai sudah dicek" > Simpan > kembali, tekan "Tandai selesai".

**Salah hapus?** Tab Konten > filter status **Sampah** > Pulihkan.

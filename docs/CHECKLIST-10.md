# 10 pemeriksaan keamanan dasar (dari video OWASP / PostgreSQL / Supabase)

Pesan utamanya benar: **dasar bukan jaminan**. Sepuluh poin ini adalah titik awal yang wajib lolos, bukan bukti web sudah aman. Tabel di bawah menunjukkan status tiap poin di proyek ini, bukti ujinya, dan apa yang masih harus dikerjakan di app asli.

Status: **Teruji** = sudah gw jalankan tesnya. **Kode siap** = ada kode di `security-kit/`, sintaks dicek, belum dijalankan di app asli. **Belum** = harus dikerjakan di app asli.

| # | Pemeriksaan | Status | Bukti / file | Yang harus dikerjakan di app asli |
|---|---|---|---|---|
| 1 | **Izin (authorization)**: setiap halaman dan API cek siapa yang boleh | Kode siap | `lib/admin-guard.ts` (getUser + AAL2 + admin_users, non-admin 404), `lib/admin-api-example.ts` | Panggil `requireAdmin()` di SETIAP halaman dan route handler admin. Tes dengan curl tanpa cookie. |
| 2 | **IDOR**: user A tidak bisa buka/ubah data user B lewat ganti ID | Kode siap | `lib/idor-example.ts`, `supabase/user-data.sql` | user_id selalu dari sesi, bukan dari body/URL. ID pakai UUID. RLS `user_id = auth.uid()`. Tes sebagai user A terhadap ID milik B. |
| 3 | **RLS**: aturan akses di level database | Kode siap | `docs/admin-schema.sql`, `supabase/rls-tests.sql` | Jalankan tes RLS di database percobaan. Dua query terakhir harus 0 baris. |
| 4 | **Hash password** | Belum (dikelola Supabase) | `docs/AUTH.md` | Pakai Supabase Auth (bcrypt). Jangan simpan password sendiri. Kalau terpaksa buat sendiri: argon2id. Jangan pernah simpan password teks asli. |
| 5 | **Login**: kuat dan tahan brute force | Kode siap | `lib/rate-limit.ts`, `docs/AUTH.md`, generator + meter di tab Keamanan admin | Aktifkan leaked password protection, panjang min 12, email confirmation, rate limit 5/menit, CAPTCHA, pesan galat seragam. |
| 6 | **MFA** | Kode siap | `lib/admin-guard.ts` (wajib AAL2) | Aktifkan TOTP di Supabase. Daftarkan 2FA admin sebelum masuk `admin_users`. |
| 7 | **SQL injection** | Teruji sebagian | `scripts/audit.sh` mendeteksi SQL dari string | Hanya query berparameter (supabase-js). Fungsi SQL `security definer` wajib `set search_path`. |
| 8 | **XSS** | **Teruji** | Lihat bagian "Hasil tes" | Jangan `dangerouslySetInnerHTML`. CSP bernonce (`middleware.ts`). |
| 9 | **Upload** | Kode siap + teruji sebagian | `lib/upload-validate.ts`; prototype menolak file kecil/non-gambar | Cek magic bytes, sharp re-encode, nama acak, tanpa SVG, bucket admin-only. Tes file .exe berekstensi .png. |
| 10 | **CSRF** | Kode siap | `lib/admin-api-example.ts` (cek Origin) | Cookie SameSite + cek Origin di semua request tulis. Tes dari domain lain: harus 404. |

## Hasil tes yang sudah dijalankan (prototype)

XSS, dengan payload `<img src=x onerror=...>`, `"><script>...</script>`, `'><svg onload=...>`:
- Parameter URL di `games.html` (`q`, `page`, `category`, `sort`): tidak ada script jalan. Nilai hanya tampil sebagai teks di kotak cari.
- `game.html?game=<payload>`: aman.
- Formulir Request diisi payload: aman, tidak ada elemen yang tersuntik.
- Admin: payload di judul, deskripsi, tag, dan nama link lewat impor, lalu semua tab dan halaman Edit dibuka. Tidak ada script jalan dan tidak ada elemen tersuntik. Judul tampil sebagai teks.
- Temuan: pagination di `lust.js` merakit HTML dari string. Aman karena parameter di-encode, tapi pola ini rapuh. **Sudah gw ganti ke pembuatan elemen DOM** (tanpa `innerHTML`). Kini `innerHTML` tidak dipakai sama sekali di kode publik maupun admin.

Pemindai pola `security-kit/scripts/audit.sh`:
- Prototype: tidak ada pola berbahaya.
- File uji yang sengaja salah (`innerHTML`, `http://`, kunci di `NEXT_PUBLIC_`, `target=_blank` tanpa `rel`): semuanya terdeteksi.

Upload di admin prototype: file `.txt`, gambar 100x100, dan file bukan gambar ditolak dengan pesan jelas. Link `http://`, `javascript:`, domain di luar daftar ditolak.

## Yang TIDAK bisa gw buktikan dari sini

Poin 1, 2, 3, 4, 5, 6, 7, 9 (sisi server), dan 10 butuh app Next.js + Supabase asli yang jalan. Di prototype statis tidak ada server, jadi di sana gw cuma bisa menulis kode dan tesnya. Jangan anggap poin-poin itu beres sampai tes di bagian bawah lolos di app asli.

## Tes yang harus dijalankan di app asli (salin hasilnya, jangan dikira)

```bash
# 1 Izin
curl -i https://DOMAIN/admin                          # harus 404 / redirect, bukan konten admin
curl -i -X POST https://DOMAIN/api/admin/content -H 'content-type: application/json' -d '{}'   # 404
# 2 IDOR: login sebagai user A, panggil dengan itemId/ID milik user B -> harus 404 / 0 baris
# 3 RLS
#   jalankan security-kit/supabase/rls-tests.sql di database percobaan
# 5 Login: kirim 30 percobaan salah dalam 1 menit -> harus kena 429
# 7 SQL injection: isi kolom cari dengan  ' OR 1=1 --   -> hasil normal/kosong, tanpa error SQL
# 8 XSS: simpan judul  <img src=x onerror=alert(1)>  -> tampil sebagai teks, tidak ada alert
# 9 Upload: ganti nama shell.exe jadi shell.png lalu upload -> ditolak; upload SVG -> ditolak
# 10 CSRF: dari halaman domain lain, kirim POST ke /api/admin/* dengan cookie korban -> 404
bash security-kit/scripts/audit.sh src               # tidak boleh ada temuan yang belum dijelaskan
npm audit --audit-level=high
```

## Dasar bukan jaminan: lapisan di atas 10 poin ini

Lihat `docs/HARDENING.md`: keamanan akun pemilik (penyebab bobol nomor satu), pengelolaan kunci rahasia, header dan CSP, backup, pemantauan, dan runbook kalau terjadi kebocoran. Setelah semuanya dikerjakan, minta satu orang teknis yang dipercaya mencoba membobol dengan izin tertulis, atau pakai layanan uji penetrasi, sebelum situs dibuka ke publik.

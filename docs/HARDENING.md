# Pengerasan keamanan Lust (versi maksimum)

Jujur dulu: **tidak ada website yang "tidak bisa dibobol"**. Yang bisa dilakukan adalah menutup semua pintu yang umum dipakai, membuat sisanya sulit, dan membuat kebocoran cepat ketahuan dan murah dipulihkan. Dokumen ini disusun dengan urutan itu. Kerjakan dari atas. Bagian A dan B paling penting, karena sebagian besar website kecil bobol lewat akun pemilik dan kunci yang bocor, bukan lewat "hacking canggih".

File kode siap pakai ada di `security-kit/` (sintaks dicek, `safe-url.ts` sudah dites logikanya; sisanya BELUM dijalankan di app Next.js asli, jadi uji dulu).

## A. Akun pemilik (vektor serangan nomor 1)

Kalau akun ini jebol, semua pengaman lain tidak berguna.

1. Aktifkan 2FA di SEMUA: email utama, GitHub, Vercel, Supabase, domain registrar, Cloudflare, dan akun Claude/ChatGPT. Pakai **passkey** atau aplikasi authenticator (bukan SMS kalau bisa dihindari). Simpan kode pemulihan di tempat offline.
2. Pakai pengelola password (Bitwarden, 1Password, atau bawaan HP). Satu password unik per layanan, minimal 16 karakter acak (generator ada di tab Keamanan admin).
3. Email utama yang dipakai mendaftar Vercel/Supabase/GitHub harus yang paling aman. Email itu jalur reset semua akun lain.
4. Waspada phishing: jangan klik link "akun diblokir" dari email/DM. Buka layanan lewat ketikan alamat atau bookmark sendiri.
5. Jangan login admin dari wifi umum atau perangkat orang lain. Aktifkan kunci layar di HP.

## B. Rahasia dan alat AI (vektor nomor 2)

1. **Jangan pernah** menempel `SUPABASE_SERVICE_ROLE_KEY`, token Vercel, atau password ke chat AI, opencode, atau Codex. Beri AI file `.env.example` saja, bukan `.env`. Kalau terlanjur: anggap bocor, ganti sekarang (langkah di bagian L).
2. Service role key hanya di server (env Vercel). Tidak boleh ada di repo, di `NEXT_PUBLIC_*`, atau di kode klien.
3. Pisahkan environment: kunci Production dan Preview berbeda. Preview jangan memakai database produksi.
4. Aktifkan GitHub **secret scanning + push protection** (Settings > Code security). Pasang workflow `security-kit/.github/workflows/security.yml` (gitleaks + npm audit).
5. Token GitHub/Vercel milik pribadi dibuat dengan izin minimum dan masa berlaku. Hapus token yang tidak dipakai.
6. Repo sebaiknya **Private**. Jika pernah Public dengan rahasia di riwayat commit, ganti kuncinya, jangan cuma menghapus file.

## C. Gerbang admin (server, bukan tampilan)

1. `/admin` dan `/api/admin/*` memanggil `requireAdmin()` (`security-kit/lib/admin-guard.ts`) di setiap halaman dan route handler. Non-admin dapat **404**.
2. Verifikasi pengguna dengan `auth.getUser()` (memeriksa ke server Supabase), bukan `getSession()`.
3. **Wajib 2FA TOTP (AAL2)** untuk semua admin. Di Supabase: Authentication > Multi-Factor, aktifkan TOTP. Daftarkan 2FA dulu lalu daftarkan akun di `admin_users`.
4. Daftar admin di tabel `admin_users`, diisi manual lewat SQL editor oleh pemilik. Tidak ada endpoint "jadikan saya admin".
5. Sesi admin maksimal 12 jam. Aktifkan "single session per user" jika tersedia, dan tombol "keluar dari semua perangkat".
6. Matikan pendaftaran publik untuk admin. Idealnya buat satu akun admin dengan email khusus (bukan email yang dipakai di tempat lain).
7. Pertimbangkan membatasi `/admin` lewat Vercel Firewall (hanya negara tertentu) atau Cloudflare Access (login tambahan sebelum halaman admin termuat). Ini lapisan murah yang efektif.

## D. Login dan password pengguna

1. Ikuti `docs/AUTH.md`: minimal 12 karakter, tolak password bocor (HIBP k-anonymity), meter kekuatan.
2. Supabase Auth: aktifkan **Leaked password protection**, set panjang minimum 12, aktifkan **email confirmation**, set masa JWT pendek (1 jam), aktifkan refresh token rotation.
3. Rate limit login: 5 per menit per IP dan 20 per jam per email (`security-kit/lib/rate-limit.ts`). Pesan galat sama untuk "email tidak ada" dan "password salah" (cegah enumerasi akun).
4. Cookie sesi: `HttpOnly`, `Secure`, `SameSite=Lax` (admin: `Strict`).
5. Aktifkan CAPTCHA (Turnstile gratis) di login, daftar, dan lapor link.

## E. Header, CSP, dan transport

1. Pasang `security-kit/next.config.security.js` (HSTS, nosniff, frame deny, Permissions-Policy, COOP/CORP) dan `security-kit/middleware.ts` (CSP dengan nonce + `no-store` dan `noindex` untuk admin). `poweredByHeader: false`.
2. Setelah deploy, cek di securityheaders.com dan Mozilla Observatory. Targetnya nilai A atau A+. Daftarkan domain ke hstspreload.org setelah HTTPS stabil.
3. Jika ada font/analitik pihak ketiga, tambahkan ke CSP satu per satu, jangan melonggarkan `script-src` dengan `'unsafe-inline'`.
4. Prototype admin sudah memakai CSP ketat (`default-src 'none'`, tanpa koneksi keluar) sebagai contoh dan lulus semua tes.

## F. Input, XSS, SQL injection

1. Semua input divalidasi di server dengan zod (`security-kit/lib/schemas.ts`), termasuk membuang karakter kontrol dan bidi.
2. Jangan `dangerouslySetInnerHTML` untuk data pengguna atau admin. Jangan render deskripsi sebagai HTML/Markdown mentah.
3. Hanya pakai query berparameter (supabase-js). Jangan merakit SQL dari string. Jika perlu fungsi SQL, `security definer` wajib `set search_path = public`.
4. Link: `security-kit/lib/safe-url.ts` (https saja, tanpa kredensial, tanpa port aneh, tanpa IP/localhost/privat, tanpa punycode, daftar domain izin). Dites terhadap 13 kasus termasuk `safelinku.com.evil.com`.
5. Link keluar: `rel="noopener noreferrer"`. Jangan ada redirect dari parameter `?next=` tanpa daftar izin (open redirect).
6. CSRF: cek header `Origin` sama dengan host pada semua request tulis (contoh ada di `admin-api-example.ts`) ditambah cookie SameSite.

## G. Upload gambar

`security-kit/lib/upload-validate.ts`: cek magic bytes (abaikan ekstensi), batas piksel (anti decompression bomb), re-encode ke WebP dengan sharp (membuang EXIF dan muatan tersembunyi), nama acak. Tanpa SVG, GIF, HTML. Bucket `covers` publik-baca, tulis hanya admin (lihat `docs/admin-schema.sql`). Tambahan: batasi jumlah upload per admin per jam.

## H. Database (Supabase)

1. **RLS aktif di setiap tabel**, tanpa pengecualian. Tabel baru = RLS dulu, baru data.
2. Jalankan `security-kit/supabase/rls-tests.sql` di database percobaan setiap kali skema berubah. Dua query terakhir harus mengembalikan 0 baris.
3. `anon key` memang publik, jadi seluruh keamanan bergantung pada RLS. Anggap siapa pun bisa memanggil API Supabase langsung dengan anon key.
4. Aktifkan **backup harian + PITR** (Point-in-Time Recovery), dan tes memulihkannya satu kali.
5. Aktifkan Network Restrictions / SSL enforcement di Database settings. Ganti password database default.
6. Matikan fitur yang tidak dipakai (mis. Realtime untuk tabel sensitif, endpoint GraphQL).
7. Audit log hanya bisa ditambah dan dibaca, tidak bisa diubah atau dihapus (policy di `docs/admin-schema.sql`).

## I. Vercel dan deployment

1. **Deployment Protection** aktif untuk Preview (Vercel Authentication). Preview jangan publik karena bisa membocorkan fitur admin dan data.
2. Aktifkan **Vercel Firewall**: Attack Challenge Mode saat diserang, rate limit rule untuk `/api/*` dan login, blokir bot yang jelas buruk.
3. Aktifkan **Cloudflare** (gratis) di depan domain: proteksi DDoS, Bot Fight Mode, WAF managed rules, aturan khusus `/admin`. Pastikan origin hanya menerima lewat Cloudflare jika memungkinkan.
4. Env var rahasia ditandai **Sensitive** di Vercel. Aktifkan 2FA wajib untuk anggota tim.
5. Domain: aktifkan registrar lock dan auto-renew, DNSSEC bila tersedia. Domain yang kedaluwarsa bisa dirampas.
6. Tambahkan `public/.well-known/security.txt` (isi emailnya).

## J. Kode dan dependensi

1. `npm audit --audit-level=high` di CI dan Dependabot mingguan (`security-kit/.github/dependabot.yml`).
2. Kunci versi dengan `package-lock.json`, pakai `npm ci`. Hindari paket asing atau baru yang tidak dikenal. Perhatikan typosquatting.
3. Branch protection untuk `main`: wajib PR, wajib CI lulus, tanpa force push.
4. Jangan jalankan skrip dari internet (`curl | bash`) di mesin yang menyimpan kunci.
5. Rahasia tidak ada di log. Jangan `console.log` token, email penuh, atau IP mentah di produksi.

## K. Privasi dan konten

1. Tanpa pelacak pihak ketiga. Jika perlu statistik, pakai yang tanpa cookie dan self-hosted.
2. Simpan data pribadi seminimal mungkin: email dan hash password saja. IP di log dibuang atau di-hash setelah 30 hari.
3. Age gate hanyalah pernyataan diri, bukan verifikasi usia. Hukum konten dewasa berbeda tiap negara. Konsultasikan dengan ahli hukum, gw bukan pengacara.
4. Konten yang menggambarkan anak di bawah umur (termasuk karakter yang digambar seperti anak-anak) dilarang total. Penjaga kata di admin hanya alat bantu. Siapkan alur takedown cepat (tombol **Tarik** di admin) dan halaman kontak untuk pelaporan.
5. Hormati permintaan penghapusan (DMCA/hak cipta). Simpan catatan siapa meminta, kapan, dan apa yang diambil.

## L. Jika terjadi kebocoran (runbook)

Lakukan berurutan, jangan panik:
1. **Batasi**: di admin tekan "Darurat: tarik semua konten" atau aktifkan Attack Challenge Mode / mode perawatan.
2. **Putus akses**: ganti password dan cabut semua sesi di email, GitHub, Vercel, Supabase. Cabut token/OAuth app yang tidak dikenal (github.com/settings/applications).
3. **Ganti kunci**: Supabase > Settings > API: rotate JWT secret / service role key. Update env Vercel, lalu redeploy. Ganti password database. Ganti token Upstash.
4. **Periksa**: `audit_log`, log Vercel, log Auth Supabase. Cari login asing, perubahan `admin_users`, link yang diganti.
5. **Pulihkan**: kembalikan dari backup/PITR bila ada data rusak. Periksa semua link download (penyerang sering mengganti link ke malware).
6. **Catat** apa yang terjadi dan apa yang diperbaiki. Beri tahu pengguna jika data mereka terdampak.

## M. Pemantauan

- Notifikasi email untuk: login admin baru, perubahan `admin_users`, lonjakan 429/401, error 5xx (Vercel Log Drains/Alerts, Supabase log alerts).
- Cek mingguan 5 menit: `npm audit`, Dependabot PR, link yang belum dicek, laporan link, daftar sesi aktif.
- Tiap 3 bulan: putar (rotate) kunci rahasia, tinjau siapa yang punya akses ke repo/Vercel/Supabase, tes pemulihan backup.

## N. Daftar uji sebelum rilis (uji sendiri atau minta teman teknis)

- [ ] Buka `/admin` tanpa login: 404. Login akun biasa: 404. Admin tanpa 2FA: 404.
- [ ] `curl -X POST /api/admin/content` tanpa cookie: 404. Dengan cookie tapi `Origin` lain: 404.
- [ ] Panggil API Supabase langsung dengan anon key: tidak bisa baca draft, tidak bisa menulis.
- [ ] Upload file `.exe` yang diganti nama `.png`, file SVG, gambar 30.000 x 30.000 px: ditolak.
- [ ] Link `http://`, `javascript:`, `https://safelinku.com.evil.com`, `https://127.0.0.1`: ditolak.
- [ ] Judul berisi `<script>`: tampil sebagai teks.
- [ ] Brute force login 30 kali: kena 429.
- [ ] `git log -p | grep -i "service_role\|secret\|password"`: kosong. gitleaks bersih.
- [ ] securityheaders.com nilai A atau lebih. Preview deployment meminta login.
- [ ] Backup berhasil dipulihkan sekali di database percobaan.

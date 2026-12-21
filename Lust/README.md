# Lust

Katalog video, game, dan manga dewasa (**18+**) bertema kelinci. Sebelumnya bernama "Dark Side".

> Repo ini sebaiknya **private**. Isinya hanya dokumen, brand, dan prototipe berisi placeholder (tanpa gambar eksplisit atau berhak cipta).

## Isi repo

| Folder / file | Fungsi |
| --- | --- |
| `AGENTS.md` | Aturan wajib untuk AI coding (opencode, Codex, Claude Code). Baca dulu. |
| `docs/REBRAND-LUST.md` | Prompt lengkap untuk membangun ulang web (sumber utama kerja AI). |
| `docs/BRAND.md` | Nama, tagline, palet, tipografi, logo. |
| `docs/AUTH.md` | Aturan login dan password kuat. |
| `docs/ADMIN.md` | Spesifikasi halaman admin (untuk AI coding) + tutorial pemilik. |
| `docs/admin-schema.sql` | USULAN skema database admin. Jangan dijalankan buta. |
| `prototype/admin.html` | Prototipe halaman admin (data demo di browser). Buka `/admin.html`. |
| `docs/CHECKLIST-10.md` | 10 pemeriksaan dasar (izin, IDOR, RLS, hash, login, MFA, SQL, XSS, upload, CSRF): status, bukti tes, dan tes untuk app asli. |
| `docs/HARDENING.md` | Pengerasan keamanan maksimum: akun, rahasia, admin, header, DB, Vercel, runbook kebocoran. |
| `security-kit/` | Kode siap pakai: middleware CSP, admin guard + 2FA, rate limit, validasi link/upload/zod, tes RLS, CI. |
| `docs/SECURITY.md` | Panduan keamanan dan checklist sebelum rilis. |
| `docs/FEATURES.md` | Daftar ide fitur berikutnya. |
| `docs/screenshots/` | Tangkapan layar prototipe (HP 390px dan desktop). |
| `prototype/` | Prototipe statis 8 halaman (HTML/CSS/JS, tanpa dependensi). Acuan visual. |
| `prototype/tools/gen.py` | Generator halaman prototipe. |

## Menjalankan prototipe

```bash
cd prototype
python3 -m http.server 8000
# buka http://localhost:8000/index.html
```

Prototipe tidak butuh install apa pun. Font Cormorant Garamond dan Inter dimuat dari Google Fonts (butuh internet; tanpa itu dipakai font cadangan).

Untuk membuat ulang halaman setelah mengubah `gen.py`:

```bash
python3 prototype/tools/gen.py
```

## Status

- Prototipe: selesai, 8 halaman (Home, Videos, Games, Game detail, Manga, Tags, Request, Profile), hamburger beranimasi, drawer, bottom nav, age gate.
- Aplikasi Next.js: belum di repo ini. Dikerjakan lewat prompt di `docs/REBRAND-LUST.md` pada repo aplikasi (Dark-Side), branch `rebrand-lust`.
- Belum ada: halaman Login/Daftar (spesifikasi ada di `docs/AUTH.md`), Lighthouse, halaman contoh komponen.

## Aturan paling penting

Konten harus tampil penuh **tanpa animasi**. Animasi hanya tambahan. Detail ada di `AGENTS.md`.

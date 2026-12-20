# Login dan password kuat

Spesifikasi untuk halaman Login dan Daftar. Belum diimplementasikan di prototipe atau aplikasi.

## Aturan password

- Minimal **12 karakter**. Panjang lebih penting daripada memaksa simbol aneh.
- Meter kekuatan langsung saat mengetik (zxcvbn). Tombol Daftar baru aktif kalau skor minimal 3 dari 4.
- Tolak password yang pernah bocor. Cek lewat Have I Been Pwned dengan metode k-anonymity (hanya 5 karakter awal hash SHA-1 yang dikirim, password utuh tidak pernah keluar dari perangkat).
- Tolak password yang mengandung email atau username.
- Tombol **Generate password**: 16 karakter acak dari `crypto.getRandomValues` (bukan `Math.random`).
- Tombol tampilkan/sembunyikan password.
- Paste harus diizinkan supaya password manager jalan. Pakai `autocomplete="new-password"` di Daftar dan `current-password` di Login.

## Sisi server

- Hash password dengan argon2id (atau bcrypt kalau argon2id tidak tersedia). Jangan simpan password polos.
- Batasi percobaan login (rate limit per IP dan per akun) dan beri pesan error yang sama untuk "email salah" dan "password salah".
- Verifikasi email sebelum akun aktif.
- Kalau memakai Supabase Auth: atur panjang minimum password dan aktifkan perlindungan password bocor jika tersedia di plan yang dipakai.

## Opsional berikutnya

- Passkey atau magic link sebagai alternatif password.
- Login admin dengan 2FA (TOTP).

## Aturan dari AGENTS.md yang tetap berlaku

Form harus tampil penuh tanpa JavaScript. Meter dan generator adalah peningkatan tambahan.

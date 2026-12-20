# Ide fitur

Urut dari yang paling berguna untuk situs katalog dan download. Setiap fitur tunduk pada `AGENTS.md` (konten tampil penuh tanpa animasi) dan `docs/SECURITY.md`.

## Batch 1

1. **Lapor link rusak (diminta pemilik).** Tombol "Report link" di tiap download, plus daftar laporan di halaman admin. Rancangan: pilihan alasan (link mati, file rusak, salah judul), batas laporan per user/IP supaya tidak jadi spam, laporan ganda untuk link yang sama digabung, dan form tetap berfungsi tanpa JavaScript. Tanpa perubahan database sampai desainnya disetujui.
2. **Tombol panik.** Satu ketukan mengganti tab ke situs netral, ditambah opsi blur thumbnail.
3. **Filter tag dua arah.** Sertakan tag tertentu dan kecualikan tag lain.
4. **Notifikasi request.** User dapat kabar saat judul yang diminta sudah ditambahkan.
5. **Lanjutkan.** Riwayat dilihat dan didownload, plus koleksi atau playlist pribadi.
6. **PWA.** Bisa dipasang di layar utama HP dan terasa seperti aplikasi.
7. **Rating ringan.** Suka atau tidak suka, tanpa komentar dulu supaya tidak perlu moderasi.
8. **Login dengan password kuat.** Lihat `docs/AUTH.md`.

## Batch 2

Untuk game:

9. **Pelacak versi.** Tiap game punya versi dan changelog singkat. User yang menyimpan game itu dapat notifikasi saat ada versi baru. Sangat cocok untuk game yang masih dikembangkan.
10. **Status per game.** "Mau main", "Sedang main", "Selesai", dan catatan pribadi. Daftar bisa disaring di Profile.
11. **Filter lanjutan.** Platform (PC/Android), bahasa (Indonesia/Inggris), status (demo/penuh/berlanjut), dan rentang ukuran file.
12. **Panduan pasang.** Bagian ringkas "Cara pasang" per game (PC dan Android), supaya user tidak bingung dan tidak perlu bertanya.
13. **Mirror link.** Admin bisa mengisi beberapa link alternatif per game; urutan ditampilkan jelas. Cocok dengan fitur lapor link.

Untuk penjelajahan:

14. **Tag yang selalu disembunyikan.** User memilih tag yang tidak ingin pernah muncul. Disimpan di akunnya dan berlaku di semua halaman.
15. **Pencarian toleran salah ketik.** Pakai full-text search dan trigram di Postgres, plus saran saat mengetik.
16. **"Mirip dengan ini".** Rekomendasi berdasarkan tag dan genre yang sama, tanpa pelacakan perilaku.
17. **Acak.** Tombol "Surprise me" memilih satu judul acak dari filter yang aktif.
18. **Toggle bahasa ID/EN.** Label antarmuka dua bahasa; pilihan tersimpan di akun atau perangkat.

Untuk admin:

19. **Jadwal terbit.** Judul disiapkan dulu lalu tampil otomatis pada waktu yang ditentukan.
20. **Impor massal.** Unggah CSV untuk menambah banyak judul sekaligus, dengan pratinjau dan validasi sebelum disimpan.
21. **Cek duplikat.** Peringatan saat judul atau link yang dimasukkan mirip dengan yang sudah ada.
22. **Log aktivitas admin.** Siapa mengubah apa dan kapan (juga bagian dari `docs/SECURITY.md`).

Untuk keamanan dan kenyamanan user:

23. **Kunci aplikasi.** PIN singkat untuk membuka situs di perangkat bersama.
24. **Sesi dan perangkat.** Daftar perangkat yang sedang login dengan tombol "Keluar dari semua perangkat".
25. **Ekspor dan hapus data.** Unduh data pribadi dan hapus akun dengan satu alur.
26. **Hemat data.** Mode yang mematikan carousel otomatis dan memuat gambar lebih kecil.
27. **Pilihan aksen.** Crimson, emas, atau ungu; kontras tetap lolos batas yang ada di `docs/BRAND.md`.

## Prioritas yang disarankan

Mulai dari yang paling berpengaruh dan murah: 1 (lapor link), 3 (filter tag), 9 (pelacak versi), 14 (tag disembunyikan), lalu 22 dan 24 (keamanan). PWA dan fitur lain menyusul.

-- USULAN: tabel data pribadi pengguna (status game, favorit, riwayat). Pola anti-IDOR: setiap baris milik satu user, RLS membatasi ke pemiliknya.
create table if not exists user_item_status (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_id uuid not null references content_items(id) on delete cascade,
  status text not null check (status in ('want','playing','done')),
  note text check (char_length(note) <= 500),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table user_item_status enable row level security;
create policy "milik sendiri baca" on user_item_status for select using (user_id = auth.uid());
create policy "milik sendiri tambah" on user_item_status for insert with check (user_id = auth.uid());
create policy "milik sendiri ubah" on user_item_status for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "milik sendiri hapus" on user_item_status for delete using (user_id = auth.uid());
-- Tes IDOR (jalankan sebagai user A, coba baca/ubah baris user B): harus 0 baris dan 0 perubahan.
-- Gunakan UUID (gen_random_uuid) untuk ID, jangan angka berurutan yang gampang ditebak.

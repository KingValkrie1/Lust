-- Jalankan di database PERCOBAAN (bukan produksi) setelah migrasi. Semua blok harus BERHASIL ditolak / mengembalikan 0 baris.
-- Cara: SQL editor Supabase. Tiap tes memakai role anon atau authenticated tanpa hak admin.
begin;
set local role anon;

-- 1) anon tidak boleh melihat draft/terhapus
do $$ begin
  if (select count(*) from content_items where status = 'draft' or deleted_at is not null) > 0 then raise exception 'GAGAL: anon bisa baca draft/terhapus'; end if;
end $$;

-- 2) anon tidak boleh menulis apa pun
do $$ begin
  begin insert into content_items(type,title,slug,genre) values ('game','x','x','x'); raise exception 'GAGAL: anon bisa insert konten';
  exception when insufficient_privilege or check_violation or others then null; end;
end $$;

-- 3) anon tidak boleh baca tabel admin
do $$ begin
  if (select count(*) from admin_users) > 0 then raise exception 'GAGAL: anon bisa baca admin_users'; end if;
  if (select count(*) from audit_log) > 0 then raise exception 'GAGAL: anon bisa baca audit_log'; end if;
  if (select count(*) from site_settings) > 0 then raise exception 'GAGAL: anon bisa baca pengaturan'; end if;
  if (select count(*) from link_reports) > 0 then raise exception 'GAGAL: anon bisa baca laporan'; end if;
end $$;
rollback;

-- 4) pengguna login biasa (bukan admin) juga tidak boleh menulis: ulangi di atas dengan
--    select set_config('request.jwt.claim.sub','<uuid-user-biasa>',true); set local role authenticated;
-- 5) Pastikan SEMUA tabel di schema public memakai RLS (hasil harus kosong):
select schemaname, tablename from pg_tables where schemaname='public' and not rowsecurity;
-- 6) Pastikan tidak ada policy "using (true)" pada operasi tulis (hasil harus kosong):
select tablename, policyname, cmd from pg_policies where schemaname='public' and cmd in ('INSERT','UPDATE','DELETE','ALL') and (qual = 'true' or with_check = 'true');

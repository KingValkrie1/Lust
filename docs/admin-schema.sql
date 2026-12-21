-- USULAN skema untuk halaman admin Lust. JANGAN dijalankan buta.
-- 1) Bandingkan dengan migrasi yang sudah ada (terutama 0012 request/admin dan 0013 manga).
-- 2) Jadikan migrasi baru yang terpisah, jangan ubah migrasi lama.
-- 3) Uji di database percobaan dulu. Minta persetujuan pemilik sebelum menjalankan di produksi.

create extension if not exists pgcrypto;

-- Siapa yang admin
create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_users where user_id = auth.uid());
$$;

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- Konten
create table if not exists content_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('game','video','manga')),
  title text not null check (char_length(title) between 1 and 120),
  slug text not null unique,
  description text not null default '' check (char_length(description) <= 4000),
  genre text not null,
  developer text, year int check (year between 1980 and 2100),
  platform text, version text, file_size text, language text,
  duration text, chapters int, manga_status text check (manga_status in ('Ongoing','Completed')),
  status text not null default 'draft' check (status in ('draft','published','scheduled')),
  publish_at timestamptz,
  thumb_path text,
  checksum_sha256 text check (checksum_sha256 is null or checksum_sha256 ~* '^[a-f0-9]{64}$'),
  adult_confirmed boolean not null default false,
  deleted_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- tidak boleh tayang tanpa konfirmasi 18+
  constraint adult_required check (status = 'draft' or adult_confirmed),
  constraint schedule_needs_time check (status <> 'scheduled' or publish_at is not null)
);
create trigger content_items_updated before update on content_items
  for each row execute function set_updated_at();
create index if not exists content_items_status_idx on content_items (status, deleted_at);

create table if not exists content_links (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references content_items(id) on delete cascade,
  label text not null default 'Download' check (char_length(label) <= 40),
  url text not null check (url ~* '^https://' and char_length(url) <= 2048),
  position int not null default 0,
  last_checked_at timestamptz
);
create index if not exists content_links_item_idx on content_links (item_id, position);

create table if not exists tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 30)
);
create table if not exists content_tags (
  item_id uuid references content_items(id) on delete cascade,
  tag_id uuid references tags(id) on delete cascade,
  primary key (item_id, tag_id)
);

create table if not exists content_screenshots (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references content_items(id) on delete cascade,
  path text not null,
  position int not null default 0
);

-- Laporan link dari pengunjung. Insert hanya lewat server (service role) dengan rate limit.
create table if not exists link_reports (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references content_items(id) on delete cascade,
  reason text not null check (reason in ('dead','broken','wrong')),
  status text not null default 'open' check (status in ('open','fixed','ignored')),
  report_count int not null default 1,
  last_reported_at timestamptz not null default now(),
  unique (item_id, reason, status)
);

-- Log aktivitas: hanya tambah dan baca, tidak bisa diubah atau dihapus
create table if not exists audit_log (
  id bigserial primary key,
  actor uuid references auth.users(id),
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);

create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default 'Lust',
  announcement text, announcement_on boolean not null default false,
  maintenance boolean not null default false,
  allowed_domains text[] not null default array['safelinku.com'],
  blocked_words text[] not null default '{}'
);
insert into site_settings (id) values (1) on conflict do nothing;

-- RLS: aktifkan di SEMUA tabel
alter table admin_users enable row level security;
alter table content_items enable row level security;
alter table content_links enable row level security;
alter table tags enable row level security;
alter table content_tags enable row level security;
alter table content_screenshots enable row level security;
alter table link_reports enable row level security;
alter table audit_log enable row level security;
alter table site_settings enable row level security;

-- Publik: hanya baca konten yang tayang dan tidak dihapus
create policy "publik baca konten tayang" on content_items for select
  using (deleted_at is null and (status = 'published' or (status = 'scheduled' and publish_at <= now())));
create policy "publik baca link konten tayang" on content_links for select
  using (exists (select 1 from content_items c where c.id = item_id and c.deleted_at is null
    and (c.status = 'published' or (c.status = 'scheduled' and c.publish_at <= now()))));
create policy "publik baca tag" on tags for select using (true);
create policy "publik baca content_tags" on content_tags for select using (true);
create policy "publik baca screenshot" on content_screenshots for select
  using (exists (select 1 from content_items c where c.id = item_id and c.deleted_at is null and c.status <> 'draft'));

-- Admin: semua
create policy "admin semua konten" on content_items for all using (is_admin()) with check (is_admin());
create policy "admin semua link" on content_links for all using (is_admin()) with check (is_admin());
create policy "admin semua tag" on tags for all using (is_admin()) with check (is_admin());
create policy "admin semua content_tags" on content_tags for all using (is_admin()) with check (is_admin());
create policy "admin semua screenshot" on content_screenshots for all using (is_admin()) with check (is_admin());
create policy "admin baca dan ubah laporan" on link_reports for select using (is_admin());
create policy "admin ubah laporan" on link_reports for update using (is_admin()) with check (is_admin());
create policy "admin baca log" on audit_log for select using (is_admin());
create policy "admin tambah log" on audit_log for insert with check (is_admin());
create policy "admin baca pengaturan" on site_settings for select using (is_admin());
create policy "admin ubah pengaturan" on site_settings for update using (is_admin()) with check (is_admin());
-- admin_users: tanpa policy = tidak ada yang bisa baca lewat klien. Isi lewat SQL editor.

-- Storage bucket gambar: publik baca, hanya admin tulis
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "covers admin tulis" on storage.objects for insert
  with check (bucket_id = 'covers' and is_admin());
create policy "covers admin ubah" on storage.objects for update
  using (bucket_id = 'covers' and is_admin());
create policy "covers admin hapus" on storage.objects for delete
  using (bucket_id = 'covers' and is_admin());

-- =====================================================================
-- Muslim Daily: skema awal (Fase 2)
-- Jalankan di Supabase SQL Editor, atau lewat Supabase CLI: supabase db push
-- =====================================================================

-- Fungsi umum untuk memperbarui kolom updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles: satu baris per user, id sama dengan auth.users.id
-- ---------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  nama          text not null default '' check (char_length(nama) <= 100),
  kota          text,
  latitude      double precision check (latitude between -90 and 90),
  longitude     double precision check (longitude between -180 and 180),
  metode_hitung text not null default 'kemenag',
  tema          text not null default 'system' check (tema in ('light', 'dark', 'system')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Membuat profil otomatis saat user baru mendaftar; nama diambil dari metadata pendaftaran.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nama)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nama', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- prayer_logs: status salat lima waktu per hari
-- Nilai status belum ditentukan di prompt; dipilih sementara dan perlu dikonfirmasi.
-- ---------------------------------------------------------------------
create table public.prayer_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  tanggal    date not null,
  salat      text not null check (salat in ('subuh', 'zuhur', 'asar', 'magrib', 'isya')),
  status     text not null default 'dikerjakan'
             check (status in ('dikerjakan', 'terlambat', 'tidak_dikerjakan')),
  created_at timestamptz not null default now(),
  unique (user_id, tanggal, salat)
);

-- ---------------------------------------------------------------------
-- dhikr_progress: progres hitungan zikir per hari
-- ---------------------------------------------------------------------
create table public.dhikr_progress (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  kategori   text not null,
  dzikir_key text not null,
  jumlah     integer not null default 0 check (jumlah >= 0),
  target     integer not null default 1 check (target > 0),
  tanggal    date not null,
  updated_at timestamptz not null default now(),
  unique (user_id, dzikir_key, tanggal)
);

create trigger dhikr_progress_set_updated_at
  before update on public.dhikr_progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- quran_progress: satu baris per user, ayat terakhir yang dibaca
-- ---------------------------------------------------------------------
create table public.quran_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  surah      integer not null check (surah between 1 and 114),
  ayat       integer not null check (ayat >= 1),
  updated_at timestamptz not null default now()
);

create trigger quran_progress_set_updated_at
  before update on public.quran_progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- favorite_prayers: doa favorit pengguna
-- ---------------------------------------------------------------------
create table public.favorite_prayers (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  doa_key    text not null,
  created_at timestamptz not null default now(),
  unique (user_id, doa_key)
);

-- ---------------------------------------------------------------------
-- ibadah_logs: catatan ibadah harian. Satu baris per jenis per hari,
-- jumlah berisi total aktivitas hari itu (bukan satu baris per kejadian).
-- ---------------------------------------------------------------------
create table public.ibadah_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  jenis      text not null check (jenis in (
               'salat_lima_waktu', 'baca_quran', 'zikir_pagi', 'zikir_petang',
               'sedekah', 'puasa_sunah', 'salat_sunah')),
  tanggal    date not null,
  jumlah     integer not null default 1 check (jumlah >= 0),
  catatan    text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, jenis, tanggal)
);

create trigger ibadah_logs_set_updated_at
  before update on public.ibadah_logs
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security
-- Setiap user hanya bisa membaca dan mengubah datanya sendiri.
-- Role anon tidak punya policy, jadi tidak bisa mengakses tabel mana pun.
-- =====================================================================
alter table public.profiles enable row level security;

create policy "profiles: select milik sendiri" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: insert milik sendiri" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: update milik sendiri" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles: delete milik sendiri" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

do $$
declare
  t text;
begin
  foreach t in array array['prayer_logs', 'dhikr_progress', 'quran_progress', 'favorite_prayers', 'ibadah_logs']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)',
      t || ' milik sendiri', t
    );
  end loop;
end;
$$;

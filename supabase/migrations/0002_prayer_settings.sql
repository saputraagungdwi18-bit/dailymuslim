-- =====================================================================
-- Muslim Daily: pengaturan jadwal dan pengingat salat (Fase 3)
-- Jalankan setelah 0001_init.sql.
-- =====================================================================

-- Pastikan metode hitung hanya berisi key yang dikenal aplikasi (lib/methods.ts).
alter table public.profiles
  add constraint profiles_metode_hitung_check
  check (metode_hitung in ('kemenag', 'mwl', 'isna', 'umm_al_qura', 'jakim', 'singapura', 'karachi', 'mesir'));

-- ---------------------------------------------------------------------
-- prayer_notification_settings: pengingat per waktu salat
-- menit_sebelum hanya boleh 0, 5, 10, atau 15.
-- ---------------------------------------------------------------------
create table public.prayer_notification_settings (
  user_id        uuid not null references auth.users (id) on delete cascade,
  salat          text not null check (salat in ('subuh', 'zuhur', 'asar', 'magrib', 'isya')),
  aktif          boolean not null default false,
  menit_sebelum  integer not null default 0 check (menit_sebelum in (0, 5, 10, 15)),
  updated_at     timestamptz not null default now(),
  primary key (user_id, salat)
);

create trigger prayer_notification_settings_set_updated_at
  before update on public.prayer_notification_settings
  for each row execute function public.set_updated_at();

alter table public.prayer_notification_settings enable row level security;

create policy "prayer_notification_settings: milik sendiri" on public.prayer_notification_settings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- =====================================================================
-- Muslim Daily: hak akses tabel untuk role authenticated (perbaikan)
-- Jalankan setelah 0001_init.sql dan 0002_prayer_settings.sql.
--
-- RLS saja tidak cukup. PostgreSQL memeriksa GRANT lebih dulu, dan pada sebagian
-- project Supabase grant default tidak berlaku untuk tabel yang dibuat lewat SQL Editor.
-- Gejalanya: "permission denied for table profiles" (kode 42501).
--
-- Grant hanya diberikan ke role authenticated. Role anon tidak diberi akses apa pun;
-- RLS tetap membatasi setiap baris ke pemiliknya.
-- =====================================================================

grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.prayer_logs,
  public.dhikr_progress,
  public.quran_progress,
  public.favorite_prayers,
  public.ibadah_logs,
  public.prayer_notification_settings
to authenticated;

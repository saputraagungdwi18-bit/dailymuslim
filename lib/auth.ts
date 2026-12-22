import { createClient } from "@/lib/supabase/server";
import { DB_SALAT, PRAYER_ORDER, type PrayerKey, type ReminderSetting } from "@/types/prayer";

export interface ProfileRow {
  id: string;
  nama: string;
  kota: string | null;
  latitude: number | null;
  longitude: number | null;
  metode_hitung: string;
  tema: string;
}

export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return { configured: false, user: null, profile: null };

  const { data } = await supabase.auth.getUser();
  if (!data.user) return { configured: true, user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nama, kota, latitude, longitude, metode_hitung, tema")
    .eq("id", data.user.id)
    .maybeSingle();

  return { configured: true, user: data.user, profile: (profile as ProfileRow | null) ?? null };
}

// Pengaturan pengingat dari database. Salat yang belum punya baris dianggap nonaktif.
export async function getReminderSettings(): Promise<ReminderSetting[]> {
  const supabase = await createClient();
  const fallback = PRAYER_ORDER.map((salat) => ({ salat, aktif: false, menitSebelum: 0 }));
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("prayer_notification_settings")
    .select("salat, aktif, menit_sebelum");

  const rows = (data ?? []) as { salat: string; aktif: boolean; menit_sebelum: number }[];
  return PRAYER_ORDER.map((salat: PrayerKey) => {
    const row = rows.find((r) => r.salat === DB_SALAT[salat]);
    return { salat, aktif: row?.aktif ?? false, menitSebelum: row?.menit_sebelum ?? 0 };
  });
}

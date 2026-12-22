// Data sesi dan jadwal yang dibutuhkan layout. Dipanggil dari Server Component.
import { getCurrentUser, getReminderSettings } from "@/lib/auth";
import { DEFAULT_METHOD } from "@/lib/methods";
import type { LocationValue, ReminderSetting } from "@/types/prayer";

export async function loadPrayerContext() {
  const { configured, user, profile } = await getCurrentUser();

  const initialLocation: LocationValue | null =
    profile && profile.kota && profile.latitude != null && profile.longitude != null
      ? { name: profile.kota, latitude: profile.latitude, longitude: profile.longitude }
      : null;

  const reminders: ReminderSetting[] = user ? await getReminderSettings() : [];

  return {
    configured,
    user,
    profile,
    initialLocation,
    initialMethod: profile?.metode_hitung ?? DEFAULT_METHOD,
    initialTema: profile?.tema ?? "system",
    reminders,
  };
}

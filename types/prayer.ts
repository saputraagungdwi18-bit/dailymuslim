export type PrayerKey = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export const PRAYER_ORDER: PrayerKey[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

export const PRAYER_LABEL: Record<PrayerKey, string> = {
  Fajr: "Subuh",
  Dhuhr: "Zuhur",
  Asr: "Asar",
  Maghrib: "Magrib",
  Isha: "Isya",
};

// Nama salat di database (tabel prayer_notification_settings) mengikuti migrasi.
export const DB_SALAT: Record<PrayerKey, string> = {
  Fajr: "subuh",
  Dhuhr: "zuhur",
  Asr: "asar",
  Maghrib: "magrib",
  Isha: "isya",
};

export const REMINDER_MINUTES = [0, 5, 10, 15] as const;

export type PrayerTimings = Record<PrayerKey, string>; // format "HH:MM"

export type ScheduleByDate = Record<string, PrayerTimings>; // kunci "YYYY-MM-DD"

export interface LocationValue {
  name: string;
  latitude: number;
  longitude: number;
}

export interface ReminderSetting {
  salat: PrayerKey;
  aktif: boolean;
  menitSebelum: number;
}

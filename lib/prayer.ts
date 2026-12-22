// Fungsi murni untuk waktu salat. Tidak bergantung pada React atau browser sehingga bisa diuji.
import { PRAYER_ORDER, type PrayerKey, type PrayerTimings } from "@/types/prayer";

// "04:17 (WIB)" -> "04:17"
export function parseAladhanTime(raw: string): string {
  return raw.trim().split(" ")[0];
}

// "22-12-2026" (format Aladhan) -> "2026-12-22"
export function dateKeyFromAladhan(raw: string): string {
  const [dd, mm, yyyy] = raw.split("-");
  return `${yyyy}-${mm}-${dd}`;
}

// Tanggal lokal sebagai "YYYY-MM-DD"
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// "YYYY-MM-DD" -> Date pukul 00:00 lokal
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

// Tujuh tanggal mulai dari startKey, format "YYYY-MM-DD"
export function weekKeys(startKey: string): string[] {
  const start = parseDateKey(startKey);
  return Array.from({ length: 7 }, (_, i) => dateKey(addDays(start, i)));
}

// Mengubah "HH:MM" menjadi Date pada hari yang sama dengan base (zona waktu perangkat)
export function toDateOn(base: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

export interface NextPrayer {
  key: PrayerKey;
  at: Date;
  isTomorrow: boolean;
}

// Salat berikutnya dari jadwal hari ini. Setelah Isya, memakai Subuh besok dari jadwal besok.
// Mengembalikan null jika jadwal besok belum tersedia (tidak menebak waktu).
export function getNextPrayer(today: PrayerTimings, now: Date, tomorrow?: PrayerTimings): NextPrayer | null {
  for (const key of PRAYER_ORDER) {
    const at = toDateOn(now, today[key]);
    if (at.getTime() > now.getTime()) return { key, at, isTomorrow: false };
  }
  if (!tomorrow) return null;
  return { key: "Fajr", at: toDateOn(addDays(now, 1), tomorrow.Fajr), isTomorrow: true };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

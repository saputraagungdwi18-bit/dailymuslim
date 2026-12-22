// Logika pengingat salat sebagai fungsi murni. Pemanggilan Notification dilakukan di komponen.
import { toDateOn } from "@/lib/prayer";
import { PRAYER_LABEL, type PrayerKey, type PrayerTimings, type ReminderSetting } from "@/types/prayer";

// Pengingat dianggap jatuh tempo selama jendela 60 detik sejak waktunya tiba.
export const REMINDER_WINDOW_MS = 60_000;

export interface DueReminder {
  id: string; // "YYYY-MM-DD:Fajr", dipakai agar tidak berbunyi dua kali
  key: PrayerKey;
  label: string;
  at: Date;
  menit: number;
}

export function dueReminders(
  timings: PrayerTimings,
  now: Date,
  settings: ReminderSetting[],
  dayKey: string,
  fired: Set<string>
): DueReminder[] {
  const out: DueReminder[] = [];
  const t = now.getTime();

  for (const s of settings) {
    if (!s.aktif) continue;
    const id = `${dayKey}:${s.salat}`;
    if (fired.has(id)) continue;

    const at = toDateOn(now, timings[s.salat]);
    const fireAt = at.getTime() - s.menitSebelum * 60_000;
    if (t >= fireAt && t <= at.getTime() + REMINDER_WINDOW_MS) {
      out.push({ id, key: s.salat, label: PRAYER_LABEL[s.salat], at, menit: s.menitSebelum });
    }
  }
  return out;
}

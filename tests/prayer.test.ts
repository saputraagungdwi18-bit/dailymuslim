import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dateKey,
  dateKeyFromAladhan,
  formatCountdown,
  getNextPrayer,
  parseAladhanTime,
  weekKeys,
} from "@/lib/prayer";
import { dueReminders } from "@/lib/reminders";
import type { PrayerTimings, ReminderSetting } from "@/types/prayer";

const TODAY: PrayerTimings = { Fajr: "04:30", Dhuhr: "11:50", Asr: "15:10", Maghrib: "17:55", Isha: "19:05" };
const TOMORROW: PrayerTimings = { Fajr: "04:31", Dhuhr: "11:50", Asr: "15:10", Maghrib: "17:56", Isha: "19:05" };

// Waktu lokal dibuat dengan konstruktor Date agar tidak bergantung pada zona waktu mesin
const at = (y: number, m: number, d: number, h: number, min: number, s = 0) => new Date(y, m - 1, d, h, min, s);

test("parseAladhanTime membuang label zona waktu", () => {
  assert.equal(parseAladhanTime("04:17 (WIB)"), "04:17");
  assert.equal(parseAladhanTime(" 11:50 "), "11:50");
});

test("dateKeyFromAladhan mengubah DD-MM-YYYY menjadi YYYY-MM-DD", () => {
  assert.equal(dateKeyFromAladhan("22-12-2026"), "2026-12-22");
});

test("dateKey memakai tanggal lokal dengan nol di depan", () => {
  assert.equal(dateKey(at(2026, 1, 5, 23, 59)), "2026-01-05");
});

test("formatCountdown mengubah milidetik menjadi HH:MM:SS", () => {
  assert.equal(formatCountdown(3_723_000), "01:02:03");
  assert.equal(formatCountdown(-5_000), "00:00:00");
  assert.equal(formatCountdown(59_999), "00:00:59");
});

test("salat berikutnya ditentukan dari waktu sekarang", () => {
  const next = getNextPrayer(TODAY, at(2026, 12, 22, 12, 0), TOMORROW);
  assert.equal(next?.key, "Asr");
  assert.equal(next?.isTomorrow, false);
  assert.equal(next?.at.getHours(), 15);
});

test("tepat pada menit salat, salat itu sudah dianggap lewat", () => {
  const next = getNextPrayer(TODAY, at(2026, 12, 22, 11, 50), TOMORROW);
  assert.equal(next?.key, "Asr");
});

test("setelah Isya, countdown mengarah ke Subuh besok dari jadwal besok", () => {
  const next = getNextPrayer(TODAY, at(2026, 12, 22, 20, 0), TOMORROW);
  assert.equal(next?.key, "Fajr");
  assert.equal(next?.isTomorrow, true);
  assert.equal(next?.at.getDate(), 23);
  assert.equal(next?.at.getHours(), 4);
  assert.equal(next?.at.getMinutes(), 31);
});

test("setelah Isya tanpa jadwal besok, tidak menebak waktu Subuh", () => {
  assert.equal(getNextPrayer(TODAY, at(2026, 12, 22, 20, 0)), null);
});

test("weekKeys melewati batas bulan dan tahun", () => {
  const keys = weekKeys("2026-12-28");
  assert.equal(keys.length, 7);
  assert.equal(keys[0], "2026-12-28");
  assert.equal(keys[6], "2027-01-03");
});

const SETTINGS: ReminderSetting[] = [
  { salat: "Maghrib", aktif: true, menitSebelum: 10 },
  { salat: "Isha", aktif: false, menitSebelum: 0 },
];

test("pengingat jatuh tempo 10 menit sebelum Magrib", () => {
  const due = dueReminders(TODAY, at(2026, 12, 22, 17, 45, 10), SETTINGS, "2026-12-22", new Set());
  assert.equal(due.length, 1);
  assert.equal(due[0].key, "Maghrib");
  assert.equal(due[0].label, "Magrib");
});

test("pengingat belum jatuh tempo sebelum jendela dimulai", () => {
  const due = dueReminders(TODAY, at(2026, 12, 22, 17, 44, 59), SETTINGS, "2026-12-22", new Set());
  assert.equal(due.length, 0);
});

test("pengingat yang sudah dibunyikan tidak berbunyi lagi di hari yang sama", () => {
  const fired = new Set<string>();
  const first = dueReminders(TODAY, at(2026, 12, 22, 17, 46), SETTINGS, "2026-12-22", fired);
  for (const d of first) fired.add(d.id);
  const second = dueReminders(TODAY, at(2026, 12, 22, 17, 47), SETTINGS, "2026-12-22", fired);
  assert.equal(first.length, 1);
  assert.equal(second.length, 0);
});

test("pengingat yang nonaktif tidak pernah berbunyi", () => {
  const due = dueReminders(TODAY, at(2026, 12, 22, 19, 5), SETTINGS, "2026-12-22", new Set());
  assert.equal(due.some((d) => d.key === "Isha"), false);
});

test("pengingat 0 menit berbunyi tepat saat waktu salat dan tidak lama sesudahnya", () => {
  const s: ReminderSetting[] = [{ salat: "Asr", aktif: true, menitSebelum: 0 }];
  assert.equal(dueReminders(TODAY, at(2026, 12, 22, 15, 10, 0), s, "2026-12-22", new Set()).length, 1);
  assert.equal(dueReminders(TODAY, at(2026, 12, 22, 15, 12, 0), s, "2026-12-22", new Set()).length, 0);
});

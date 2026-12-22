// Klien API Aladhan (v1). Dokumentasi: https://aladhan.com/prayer-times-api
// Endpoint yang dipakai: GET /v1/calendar?latitude&longitude&month&year&method
// Daftar ID metode: GET /v1/methods (Kemenag RI = 20).
import { getMethod } from "@/lib/methods";
import { addDays, dateKey, dateKeyFromAladhan, parseAladhanTime, parseDateKey } from "@/lib/prayer";
import { PRAYER_ORDER, type PrayerTimings, type ScheduleByDate } from "@/types/prayer";

const BASE_URL = "https://api.aladhan.com/v1";

interface AladhanDay {
  timings: Record<string, string>;
  date: { gregorian: { date: string } };
}

// Satu bulan penuh dalam satu permintaan. Hasilnya dipetakan per tanggal "YYYY-MM-DD".
async function fetchMonth(
  latitude: number,
  longitude: number,
  month: number,
  year: number,
  methodKey: string
): Promise<ScheduleByDate> {
  const method = getMethod(methodKey);
  if (!method) throw new Error("Metode hitung tidak dikenal");

  const url = new URL(`${BASE_URL}/calendar`);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("month", String(month));
  url.searchParams.set("year", String(year));
  url.searchParams.set("method", String(method.apiId));

  let res: Response;
  try {
    res = await fetch(url.toString());
  } catch {
    throw new Error("Tidak bisa terhubung ke layanan jadwal salat. Periksa koneksi internet Anda.");
  }
  if (!res.ok) throw new Error(`Layanan jadwal salat mengembalikan error (HTTP ${res.status}).`);

  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error("Respons jadwal salat tidak valid.");
  }

  const out: ScheduleByDate = {};
  for (const day of json.data as AladhanDay[]) {
    const key = dateKeyFromAladhan(day.date.gregorian.date);
    const timings = {} as PrayerTimings;
    for (const p of PRAYER_ORDER) {
      const raw = day.timings[p];
      if (!raw) throw new Error(`Data ${p} tidak tersedia dari layanan jadwal.`);
      timings[p] = parseAladhanTime(raw);
    }
    out[key] = timings;
  }
  return out;
}

// Mengambil jadwal untuk rentang "days" hari mulai dari startKey. Bisa melewati batas bulan,
// sehingga dua bulan diambil bila perlu. Menggabungkan hasilnya menjadi satu peta.
export async function fetchScheduleRange(
  latitude: number,
  longitude: number,
  methodKey: string,
  startKey: string,
  days: number
): Promise<ScheduleByDate> {
  const start = parseDateKey(startKey);
  const months = new Map<string, { month: number; year: number }>();
  for (let i = 0; i < days; i++) {
    const d = addDays(start, i);
    const id = `${d.getFullYear()}-${d.getMonth() + 1}`;
    months.set(id, { month: d.getMonth() + 1, year: d.getFullYear() });
  }

  const results = await Promise.all(
    [...months.values()].map(({ month, year }) => fetchMonth(latitude, longitude, month, year, methodKey))
  );

  const merged: ScheduleByDate = {};
  for (const r of results) Object.assign(merged, r);

  const wanted = Array.from({ length: days }, (_, i) => dateKey(addDays(start, i)));
  const out: ScheduleByDate = {};
  for (const k of wanted) if (merged[k]) out[k] = merged[k];
  return out;
}

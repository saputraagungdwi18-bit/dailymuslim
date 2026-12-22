// Logika murni Tracker ibadah (Fase 5). Tidak bergantung pada React atau database.
import { addDays, dateKey, parseDateKey } from "@/lib/prayer";

export type JenisId =
  | "salat_lima_waktu"
  | "baca_quran"
  | "zikir_pagi"
  | "zikir_petang"
  | "sedekah"
  | "puasa_sunah"
  | "salat_sunah";

export interface JenisInfo {
  id: JenisId;
  label: string;
  satuan: string;
  max: number; // batas maksimum per hari, juga dipakai untuk validasi di server
  hint: string;
}

export const JENIS: JenisInfo[] = [
  { id: "salat_lima_waktu", label: "Salat fardu", satuan: "waktu", max: 5, hint: "Jumlah dari 5 waktu yang sudah dikerjakan" },
  { id: "baca_quran", label: "Membaca Al-Qur'an", satuan: "sesi", max: 100, hint: "Jumlah sesi membaca hari ini" },
  { id: "zikir_pagi", label: "Zikir pagi", satuan: "kali", max: 1, hint: "Sudah dibaca hari ini" },
  { id: "zikir_petang", label: "Zikir petang", satuan: "kali", max: 1, hint: "Sudah dibaca hari ini" },
  { id: "sedekah", label: "Sedekah", satuan: "kali", max: 100, hint: "Jumlah sedekah hari ini" },
  { id: "puasa_sunah", label: "Puasa sunah", satuan: "hari", max: 1, hint: "Sedang berpuasa sunah" },
  { id: "salat_sunah", label: "Salat sunah", satuan: "kali", max: 50, hint: "Jumlah salat sunah hari ini" },
];

export const JENIS_IDS: JenisId[] = JENIS.map((j) => j.id);
export const MAX_RANGE_DAYS = 93;

export interface LogRow {
  jenis: string;
  tanggal: string; // "YYYY-MM-DD"
  jumlah: number;
}

export function isJenis(value: string): value is JenisId {
  return (JENIS_IDS as string[]).includes(value);
}

export function jenisInfo(id: JenisId): JenisInfo {
  return JENIS.find((j) => j.id === id)!;
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Daftar tanggal dari (endKey - days + 1) sampai endKey, urut menaik.
export function lastDays(endKey: string, days: number): string[] {
  const end = parseDateKey(endKey);
  return Array.from({ length: days }, (_, i) => dateKey(addDays(end, i - days + 1)));
}

// Mengganti atau menambah satu baris (jenis + tanggal) tanpa mengubah baris lain.
export function setRow(rows: LogRow[], jenis: string, tanggal: string, jumlah: number): LogRow[] {
  const rest = rows.filter((r) => !(r.jenis === jenis && r.tanggal === tanggal));
  return [...rest, { jenis, tanggal, jumlah }];
}

export function valueOf(rows: LogRow[], jenis: string, tanggal: string): number {
  return rows.find((r) => r.jenis === jenis && r.tanggal === tanggal)?.jumlah ?? 0;
}

function inRange(r: LogRow, keys: string[]) {
  return keys.length > 0 && r.tanggal >= keys[0] && r.tanggal <= keys[keys.length - 1];
}

// Total dan jumlah hari aktif per jenis dalam rentang tanggal.
export function totalsByJenis(rows: LogRow[], keys: string[]): Record<JenisId, { total: number; hariAktif: number }> {
  const out = {} as Record<JenisId, { total: number; hariAktif: number }>;
  for (const id of JENIS_IDS) out[id] = { total: 0, hariAktif: 0 };
  for (const r of rows) {
    if (!isJenis(r.jenis) || !inRange(r, keys) || r.jumlah <= 0) continue;
    out[r.jenis].total += r.jumlah;
    out[r.jenis].hariAktif += 1;
  }
  return out;
}

// Persentase hari dalam rentang yang punya minimal satu aktivitas.
export function konsistensi(rows: LogRow[], keys: string[]): number {
  if (keys.length === 0) return 0;
  const aktif = new Set<string>();
  for (const r of rows) if (r.jumlah > 0 && inRange(r, keys)) aktif.add(r.tanggal);
  return Math.round((aktif.size / keys.length) * 100);
}

// Jumlah jenis yang tercatat (lebih dari 0) per hari, untuk grafik dan kalender.
export function aktivitasHarian(rows: LogRow[], keys: string[]): { tanggal: string; jenisAktif: number }[] {
  return keys.map((tanggal) => ({
    tanggal,
    jenisAktif: new Set(rows.filter((r) => r.tanggal === tanggal && r.jumlah > 0 && isJenis(r.jenis)).map((r) => r.jenis)).size,
  }));
}

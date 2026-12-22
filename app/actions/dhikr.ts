"use server";

import { createClient } from "@/lib/supabase/server";
import { DZIKIR } from "@/lib/data/dhikr";

type Result = { ok: true } | { ok: false; error: string };

const TANGGAL_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_JUMLAH = 100_000;

function validTanggal(t: string) {
  if (!TANGGAL_RE.test(t)) return false;
  const d = new Date(`${t}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === t;
}

export interface SaveDhikrInput {
  dzikirKey: string;
  jumlah: number;
  tanggal: string; // "YYYY-MM-DD" menurut tanggal lokal pengguna
}

// Menyimpan jumlah hitungan. Target diambil dari data zikir di server agar tidak bisa dimanipulasi dari klien.
export async function saveDhikrCount(input: SaveDhikrInput): Promise<Result> {
  const item = DZIKIR.find((d) => d.id === input.dzikirKey);
  if (!item) return { ok: false, error: "Zikir tidak dikenal." };
  if (!Number.isInteger(input.jumlah) || input.jumlah < 0 || input.jumlah > MAX_JUMLAH)
    return { ok: false, error: "Jumlah tidak valid." };
  if (!validTanggal(input.tanggal)) return { ok: false, error: "Tanggal tidak valid." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Masuk terlebih dahulu untuk menyimpan progres." };

  const { error } = await supabase.from("dhikr_progress").upsert(
    {
      user_id: auth.user.id,
      dzikir_key: item.id,
      kategori: item.kategori[0],
      jumlah: input.jumlah,
      target: item.target_default,
      tanggal: input.tanggal,
    },
    { onConflict: "user_id,dzikir_key,tanggal" }
  );
  if (error) return { ok: false, error: "Progres gagal disimpan. Coba lagi." };
  return { ok: true };
}

export type LoadResult =
  | { ok: true; rows: { dzikir_key: string; jumlah: number; target: number }[] }
  | { ok: false; error: string };

// Memuat progres satu tanggal. RLS memastikan hanya baris milik pengguna yang dikembalikan.
export async function loadDhikrProgress(tanggal: string): Promise<LoadResult> {
  if (!validTanggal(tanggal)) return { ok: false, error: "Tanggal tidak valid." };
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: true, rows: [] };

  const { data, error } = await supabase
    .from("dhikr_progress")
    .select("dzikir_key, jumlah, target")
    .eq("tanggal", tanggal);
  if (error) return { ok: false, error: "Progres gagal dimuat. Muat ulang halaman." };
  return { ok: true, rows: (data ?? []) as { dzikir_key: string; jumlah: number; target: number }[] };
}

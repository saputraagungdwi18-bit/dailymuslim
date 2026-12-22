"use server";

import { createClient } from "@/lib/supabase/server";
import { isJenis, isValidDateKey, jenisInfo, MAX_RANGE_DAYS, type LogRow } from "@/lib/tracker";
import { parseDateKey } from "@/lib/prayer";

type Result = { ok: true } | { ok: false; error: string };

export async function saveIbadah(input: { jenis: string; tanggal: string; jumlah: number }): Promise<Result> {
  if (!isJenis(input.jenis)) return { ok: false, error: "Jenis ibadah tidak dikenal." };
  if (!isValidDateKey(input.tanggal)) return { ok: false, error: "Tanggal tidak valid." };
  const info = jenisInfo(input.jenis);
  if (!Number.isInteger(input.jumlah) || input.jumlah < 0 || input.jumlah > info.max)
    return { ok: false, error: `Jumlah harus antara 0 dan ${info.max}.` };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Masuk terlebih dahulu." };

  const { error } = await supabase.from("ibadah_logs").upsert(
    { user_id: auth.user.id, jenis: input.jenis, tanggal: input.tanggal, jumlah: input.jumlah },
    { onConflict: "user_id,jenis,tanggal" }
  );
  if (error) return { ok: false, error: "Catatan gagal disimpan. Coba lagi." };
  return { ok: true };
}

export type LoadIbadah = { ok: true; rows: LogRow[] } | { ok: false; error: string };

export async function loadIbadah(input: { from: string; to: string }): Promise<LoadIbadah> {
  if (!isValidDateKey(input.from) || !isValidDateKey(input.to)) return { ok: false, error: "Tanggal tidak valid." };
  const days = (parseDateKey(input.to).getTime() - parseDateKey(input.from).getTime()) / 86_400_000 + 1;
  if (days < 1 || days > MAX_RANGE_DAYS) return { ok: false, error: "Rentang tanggal terlalu panjang." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: true, rows: [] };

  const { data, error } = await supabase
    .from("ibadah_logs")
    .select("jenis, tanggal, jumlah")
    .gte("tanggal", input.from)
    .lte("tanggal", input.to);
  if (error) return { ok: false, error: "Catatan gagal dimuat. Muat ulang halaman." };
  return { ok: true, rows: (data ?? []) as LogRow[] };
}

"use server";

import { createClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

export async function saveQuranProgress(surah: number, ayat: number): Promise<Result> {
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) return { ok: false, error: "Nomor surah tidak valid." };
  if (!Number.isInteger(ayat) || ayat < 1 || ayat > 286) return { ok: false, error: "Nomor ayat tidak valid." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Masuk terlebih dahulu." };

  const { error } = await supabase
    .from("quran_progress")
    .upsert({ user_id: auth.user.id, surah, ayat }, { onConflict: "user_id" });
  if (error) return { ok: false, error: "Progres membaca gagal disimpan." };
  return { ok: true };
}

export async function loadQuranProgress(): Promise<{ ok: true; surah: number; ayat: number } | { ok: true; surah: null } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: true, surah: null };

  const { data, error } = await supabase.from("quran_progress").select("surah, ayat").maybeSingle();
  if (error) return { ok: false, error: "Progres membaca gagal dimuat." };
  if (!data) return { ok: true, surah: null };
  return { ok: true, surah: data.surah, ayat: data.ayat };
}

"use server";

import { createClient } from "@/lib/supabase/server";
import { DOA, DOA_QURAN } from "@/lib/data/doa";

type Result = { ok: true } | { ok: false; error: string };

export async function setFavoriteDoa(doaKey: string, favorit: boolean): Promise<Result> {
  if (!DOA.some((d) => d.id === doaKey) && !DOA_QURAN.some((d) => d.id === doaKey)) return { ok: false, error: "Doa tidak dikenal." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Masuk terlebih dahulu untuk menyimpan favorit." };

  if (favorit) {
    const { error } = await supabase
      .from("favorite_prayers")
      .upsert({ user_id: auth.user.id, doa_key: doaKey }, { onConflict: "user_id,doa_key" });
    if (error) return { ok: false, error: "Favorit gagal disimpan." };
  } else {
    const { error } = await supabase.from("favorite_prayers").delete().eq("doa_key", doaKey);
    if (error) return { ok: false, error: "Favorit gagal dihapus." };
  }
  return { ok: true };
}

export async function loadFavoriteDoa(): Promise<{ ok: true; keys: string[] } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: true, keys: [] };

  const { data, error } = await supabase.from("favorite_prayers").select("doa_key");
  if (error) return { ok: false, error: "Favorit gagal dimuat." };
  return { ok: true, keys: (data ?? []).map((r: { doa_key: string }) => r.doa_key) };
}

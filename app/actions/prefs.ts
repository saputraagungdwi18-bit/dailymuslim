"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const TEMA = ["light", "dark", "system"] as const;

export async function saveTheme(tema: string): Promise<Result> {
  if (!(TEMA as readonly string[]).includes(tema)) return { ok: false, error: "Tema tidak dikenal." };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Masuk terlebih dahulu." };

  const { error } = await supabase.from("profiles").upsert({ id: auth.user.id, tema }, { onConflict: "id" });
  if (error) return { ok: false, error: "Tema gagal disimpan. Coba lagi." };

  revalidatePath("/", "layout");
  return { ok: true };
}

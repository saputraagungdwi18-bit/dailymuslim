"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMethod } from "@/lib/methods";
import { DB_SALAT, PRAYER_ORDER, REMINDER_MINUTES, type ReminderSetting } from "@/types/prayer";

type Result = { ok: true } | { ok: false; error: string };

// Saat development, pesan asli dari Supabase ditampilkan agar penyebabnya terlihat.
function debugMessage(context: string, error: { message: string; code?: string; details?: string | null; hint?: string | null }, fallback: string) {
  if (process.env.NODE_ENV === "production") return fallback;
  console.error(`[${context}] Supabase error:`, error);
  return `${fallback} (debug: ${error.message}${error.code ? ` [${error.code}]` : ""})`;
}


type Auth =
  | { ok: true; supabase: Awaited<ReturnType<typeof createClient>> & object; userId: string }
  | { ok: false; error: string };

async function requireUser(): Promise<Auth> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Supabase belum dikonfigurasi." };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "Silakan masuk terlebih dahulu." };
  return { ok: true, supabase, userId: data.user.id };
}

export async function saveLocation(loc: { name: string; latitude: number; longitude: number }): Promise<Result> {
  const name = typeof loc.name === "string" ? loc.name.trim() : "";
  if (name.length < 1 || name.length > 100) return { ok: false, error: "Nama lokasi tidak valid." };
  if (!Number.isFinite(loc.latitude) || loc.latitude < -90 || loc.latitude > 90)
    return { ok: false, error: "Latitude tidak valid." };
  if (!Number.isFinite(loc.longitude) || loc.longitude < -180 || loc.longitude > 180)
    return { ok: false, error: "Longitude tidak valid." };

  const auth = await requireUser();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("profiles")
    .upsert(
      { id: auth.userId, kota: name, latitude: loc.latitude, longitude: loc.longitude },
      { onConflict: "id" }
    );
  if (error) return { ok: false, error: debugMessage("saveLocation", error, "Lokasi gagal disimpan. Coba lagi.") };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveMethod(key: string): Promise<Result> {
  if (!getMethod(key)) return { ok: false, error: "Metode hitung tidak dikenal." };

  const auth = await requireUser();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("profiles")
    .upsert({ id: auth.userId, metode_hitung: key }, { onConflict: "id" });
  if (error) return { ok: false, error: debugMessage("saveMethod", error, "Metode gagal disimpan. Coba lagi.") };

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveReminderSettings(list: ReminderSetting[]): Promise<Result> {
  const rows = [];
  for (const salat of PRAYER_ORDER) {
    const s = list.find((x) => x.salat === salat);
    const menit = s?.menitSebelum ?? 0;
    if (!(REMINDER_MINUTES as readonly number[]).includes(menit))
      return { ok: false, error: "Pilihan menit pengingat tidak valid." };
    rows.push({ salat: DB_SALAT[salat], aktif: s?.aktif === true, menit_sebelum: menit });
  }

  const auth = await requireUser();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("prayer_notification_settings")
    .upsert(rows.map((r) => ({ ...r, user_id: auth.userId })), { onConflict: "user_id,salat" });
  if (error) return { ok: false, error: debugMessage("saveReminderSettings", error, "Pengaturan pengingat gagal disimpan. Coba lagi.") };

  revalidatePath("/", "layout");
  return { ok: true };
}

import { connection } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Klien Supabase untuk Server Components dan Server Actions. Mengembalikan null jika belum dikonfigurasi.
export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) return null;

  // Sesi bergantung pada waktu saat request. supabase-js memanggil Date.now() untuk mengecek
  // masa berlaku token, jadi rute ini harus dirender saat request, bukan saat build.
  await connection();

  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Dipanggil dari Server Component (hanya baca); proxy sudah memperbarui sesi.
        }
      },
    },
  });
}

"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { siteOrigin } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { SETUP_MESSAGE } from "@/lib/supabase/env";
import type { FormState } from "@/lib/auth-types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

// Hanya izinkan redirect internal untuk mencegah open redirect.
function safeNext(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = str(formData, "nama");
  const email = str(formData, "email");
  const password = str(formData, "password");
  const confirm = str(formData, "confirm");
  const fields = { nama, email };

  if (nama.length < 2) return { error: "Nama minimal 2 karakter.", fields };
  if (nama.length > 100) return { error: "Nama maksimal 100 karakter.", fields };
  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid.", fields };
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter.", fields };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak sama.", fields };

  const supabase = await createClient();
  if (!supabase) return { error: SETUP_MESSAGE, fields };

  // Tautan konfirmasi kembali ke /auth/callback pada alamat aplikasi yang benar.
  const origin = await siteOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nama }, emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    if (/already registered|already been registered/i.test(error.message)) {
      return { error: "Email ini sudah terdaftar. Silakan masuk.", fields };
    }
    if (/rate limit/i.test(error.message)) {
      return { error: "Terlalu banyak percobaan email. Tunggu beberapa menit, lalu coba lagi.", fields };
    }
    // Saat development, tampilkan pesan asli dari Supabase agar penyebabnya mudah ditemukan.
    if (process.env.NODE_ENV !== "production") {
      console.error("[signUp] Supabase error:", error);
      return { error: `Pendaftaran gagal (debug): ${error.message}`, fields };
    }
    return { error: "Pendaftaran gagal. Coba beberapa saat lagi.", fields };
  }

  // Jika konfirmasi email aktif, session belum ada sampai email dikonfirmasi.
  if (!data.session) {
    return {
      message: `Kami sudah mengirim tautan konfirmasi ke ${email}. Buka email tersebut, lalu masuk.`,
      fields,
    };
  }

  redirect("/");
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  const password = str(formData, "password");
  const next = safeNext(str(formData, "next"));
  const fields = { email };

  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid.", fields };
  if (!password) return { error: "Kata sandi wajib diisi.", fields };

  const supabase = await createClient();
  if (!supabase) return { error: SETUP_MESSAGE, fields };

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (/email not confirmed/i.test(error.message)) {
      return {
        error: "Email Anda belum dikonfirmasi. Cek kotak masuk atau folder spam, lalu klik tautan konfirmasi.",
        fields,
      };
    }
    if (/invalid login credentials/i.test(error.message)) {
      return { error: "Email atau kata sandi salah.", fields };
    }
    if (process.env.NODE_ENV !== "production") {
      console.error("[signIn] Supabase error:", error);
      return { error: `Gagal masuk (debug): ${error.message}`, fields };
    }
    return { error: "Gagal masuk. Coba beberapa saat lagi.", fields };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/masuk");
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const nama = str(formData, "nama");
  const fields = { nama };

  if (nama.length < 2) return { error: "Nama minimal 2 karakter.", fields };
  if (nama.length > 100) return { error: "Nama maksimal 100 karakter.", fields };

  const supabase = await createClient();
  if (!supabase) return { error: SETUP_MESSAGE, fields };

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/masuk");

  // upsert agar profil tetap tersimpan meskipun baris profil belum pernah dibuat.
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: auth.user.id, nama }, { onConflict: "id" });

  if (error) return { error: "Profil gagal disimpan. Coba lagi.", fields };

  revalidatePath("/", "layout");
  return { message: "Profil berhasil disimpan.", fields };
}

// Meminta tautan reset kata sandi. Respons selalu sama, agar tidak bisa dipakai untuk menebak email terdaftar.
export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email");
  const fields = { email };
  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid.", fields };

  const supabase = await createClient();
  if (!supabase) return { error: SETUP_MESSAGE, fields };

  // Tautan dari email kembali ke /auth/callback, lalu diteruskan ke halaman pilih kata sandi baru.
  const origin = await siteOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });
  // Batas kirim email tidak disembunyikan, supaya pengguna tahu emailnya belum terkirim.
  if (error && /rate limit/i.test(error.message)) {
    return { error: "Terlalu banyak permintaan email. Tunggu beberapa menit, lalu coba lagi.", fields };
  }

  return {
    message: "Jika email itu terdaftar, tautan untuk membuat kata sandi baru sudah dikirim. Cek kotak masuk atau folder spam.",
    fields,
  };
}

// Menyimpan kata sandi baru. Hanya berjalan jika pengguna sudah masuk lewat tautan reset.
export async function setNewPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = str(formData, "password");
  const confirm = str(formData, "confirm");

  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak sama." };

  const supabase = await createClient();
  if (!supabase) return { error: SETUP_MESSAGE };

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Tautan reset sudah tidak berlaku. Minta tautan baru dari halaman Lupa kata sandi." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Kata sandi gagal diubah. Coba lagi, atau minta tautan baru." };

  // Keluar dari sesi reset, lalu minta masuk dengan kata sandi baru.
  await supabase.auth.signOut();
  redirect("/masuk?reset=ok");
}

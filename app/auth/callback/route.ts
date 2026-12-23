import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isRecoveryToken } from "@/lib/auth-amr";

// Hanya izinkan tujuan relatif di aplikasi ini, agar tidak bisa dipakai untuk mengalihkan ke situs lain.
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

// Menukar kode dari tautan email (konfirmasi atau reset kata sandi) menjadi sesi, lalu meneruskan ke tujuan.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const supabase = await createClient();
  if (code && supabase) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Tautan reset kata sandi selalu diarahkan ke halaman pilih kata sandi baru, apa pun parameter next-nya.
      const tujuan = isRecoveryToken(data.session?.access_token) ? "/reset-password" : next;
      return NextResponse.redirect(new URL(tujuan, request.url));
    }
  }
  return NextResponse.redirect(new URL("/masuk?error=konfirmasi", request.url));
}

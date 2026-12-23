import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.redirect(new URL("/masuk?error=konfirmasi", request.url));
}

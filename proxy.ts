import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { isRecoveryToken } from "@/lib/auth-amr";

// Rute yang boleh diakses tanpa login. Semua rute lain wajib login.
const PUBLIC_PATHS = ["/masuk", "/daftar", "/auth/callback", "/jadwal", "/zikir", "/doa", "/offline", "/sw.js", "/manifest.webmanifest", "/lupa-sandi"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { response, user, accessToken } = await updateSession(request);
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  // Sesi dari tautan reset: kata sandi baru harus dipilih dulu, sebelum bisa memakai aplikasi.
  if (user && isRecoveryToken(accessToken) && pathname !== "/reset-password" && pathname !== "/auth/callback") {
    const url = request.nextUrl.clone();
    url.pathname = "/reset-password";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!isPublic && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/masuk";
    url.search = "";
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && (pathname === "/masuk" || pathname === "/daftar")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};

import { headers } from "next/headers";

// Alamat dasar aplikasi, dipakai untuk tautan di email (konfirmasi dan reset kata sandi).
// Prioritas: NEXT_PUBLIC_SITE_URL (disarankan di Vercel), lalu header request.
export async function siteOrigin(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, "");

  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;

  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

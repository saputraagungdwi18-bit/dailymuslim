// Mendeteksi apakah sesi berasal dari tautan reset kata sandi.
// Supabase mencatat metode login di klaim "amr" pada access token, dengan method "recovery" untuk reset.
export function isRecoveryToken(accessToken: string | undefined | null): boolean {
  if (!accessToken) return false;
  const parts = accessToken.split(".");
  if (parts.length < 2) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
      amr?: { method?: string }[];
    };
    return Array.isArray(payload.amr) && payload.amr.some((x) => x.method === "recovery");
  } catch {
    return false;
  }
}

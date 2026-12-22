"use client";

import { useEffect } from "react";

// Mendaftarkan service worker. Hanya di production agar tidak mengganggu pengembangan.
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Pendaftaran gagal: aplikasi tetap berjalan normal sebagai web biasa.
    });
  }, []);
  return null;
}

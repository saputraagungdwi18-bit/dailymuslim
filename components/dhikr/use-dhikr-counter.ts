"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveDhikrCount } from "@/app/actions/dhikr";

type SaveStatus = "idle" | "saving" | "saved" | "error";

// Penghitung dengan antrean kecil: perubahan disimpan setelah jeda 800 ms tanpa ketukan baru.
// Nilai terakhir dikirim saat pengguna pindah halaman, menutup tab, atau tab disembunyikan.
// Catatan: pada penutupan tab, pengiriman bersifat best-effort karena server action tidak bisa dipastikan selesai.
export function useDhikrCounter(opts: { dzikirKey: string; tanggal: string; initial: number; enabled: boolean }) {
  const { dzikirKey, tanggal, initial, enabled } = opts;
  const [jumlah, setJumlah] = useState(initial);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (pending.current === null) return;
    const value = pending.current;
    pending.current = null;
    setStatus("saving");
    const res = await saveDhikrCount({ dzikirKey, jumlah: value, tanggal });
    if (res.ok) {
      setStatus("saved");
      setError(null);
    } else {
      setStatus("error");
      setError(res.error);
    }
  }, [dzikirKey, tanggal]);

  const schedule = useCallback(
    (value: number) => {
      pending.current = value;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void flush();
      }, 800);
    },
    [flush]
  );

  const tambah = useCallback(() => {
    if (!enabled) return;
    const next = jumlah + 1;
    setJumlah(next);
    schedule(next);
  }, [enabled, jumlah, schedule]);

  const reset = useCallback(() => {
    if (!enabled) return;
    setJumlah(0);
    pending.current = 0;
    void flush();
  }, [enabled, flush]);

  // Simpan nilai terakhir saat komponen dilepas atau tab disembunyikan/ditutup.
  useEffect(() => {
    const onHide = () => {
      void flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
      void flush();
    };
  }, [flush]);

  return { jumlah, tambah, reset, status, error };
}

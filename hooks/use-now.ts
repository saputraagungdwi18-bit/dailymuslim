"use client";

import { useEffect, useState } from "react";

// Mengembalikan null pada render pertama (server) agar tidak terjadi hydration mismatch.
export function useNow(intervalMs = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Sinkronisasi awal setelah mount (hanya sekali), agar server dan client tidak mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}

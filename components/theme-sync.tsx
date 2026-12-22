"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

// Menerapkan tema dari profil saat aplikasi dibuka. Sumber kebenaran: profiles.tema.
export function ThemeSync({ tema }: { tema: string }) {
  const { setTheme } = useTheme();
  useEffect(() => {
    if (tema === "light" || tema === "dark" || tema === "system") setTheme(tema);
  }, [tema, setTheme]);
  return null;
}

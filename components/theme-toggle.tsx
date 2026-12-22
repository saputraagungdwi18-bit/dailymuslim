"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveTheme } from "@/app/actions/prefs";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Menandai sudah di client agar ikon tema tidak mismatch saat hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Ganti tema"
      title={mounted ? (isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap") : undefined}
      onClick={() => {
        const next = isDark ? "light" : "dark";
        setTheme(next);
        // Tema juga disimpan ke profil. Untuk tamu, saveTheme mengembalikan error yang diabaikan.
        void saveTheme(next);
      }}
    >
      {mounted && (isDark ? <Sun className="size-4" /> : <Moon className="size-4" />)}
    </Button>
  );
}

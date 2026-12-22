"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { loadQuranProgress } from "@/app/actions/quran";
import { fetchDaftarSurah, type SurahInfo } from "@/lib/quran-api";

type State =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "ready"; surah: SurahInfo; ayat: number }
  | { status: "error"; error: string };

// Progres membaca dari quran_progress. Tanpa data, tampilkan empty state, bukan angka.
export function QuranCard() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    Promise.all([loadQuranProgress(), fetchDaftarSurah()])
      .then(([p, daftar]) => {
        if (!active) return;
        if (!p.ok) return setState({ status: "error", error: p.error });
        if (p.surah === null) return setState({ status: "empty" });
        const info = daftar.find((s) => s.number === p.surah);
        if (!info) return setState({ status: "empty" });
        setState({ status: "ready", surah: info, ayat: p.ayat });
      })
      .catch(() => active && setState({ status: "error", error: "Progres Al-Qur'an belum bisa dimuat." }));
    return () => {
      active = false;
    };
  }, []);

  const persen = state.status === "ready" ? Math.round((state.ayat / state.surah.numberOfAyahs) * 100) : 0;

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-semibold">Progres Al-Qur&apos;an</p>
          <Link href="/quran" aria-label="Buka Al-Qur'an" className="text-muted-foreground">
            <ChevronRight className="size-4" />
          </Link>
        </div>
        {state.status === "loading" && <p className="text-sm text-muted-foreground">Memuat…</p>}
        {state.status === "empty" && (
          <p className="text-sm text-muted-foreground">Belum ada ayat yang ditandai. Buka Al-Qur&apos;an untuk mulai membaca.</p>
        )}
        {state.status === "error" && <p className="text-sm text-destructive">{state.error}</p>}
        {state.status === "ready" && (
          <>
            <p className="text-sm text-muted-foreground">
              Terakhir dibaca: {state.surah.englishName} ayat {state.ayat} dari {state.surah.numberOfAyahs}
            </p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={persen}>
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${persen}%` }} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingCard, ErrorCard } from "@/components/page-states";
import { fetchSurahLengkap, type SurahLengkap } from "@/lib/quran-api";
import type { DoaQuran } from "@/lib/data/doa";

// Cache sederhana per surah agar satu surah tidak diminta berulang.
const cache = new Map<number, Promise<SurahLengkap>>();
function surahOnce(n: number) {
  if (!cache.has(n)) {
    const p = fetchSurahLengkap(n);
    p.catch(() => cache.delete(n));
    cache.set(n, p);
  }
  return cache.get(n)!;
}

export function QuranDoaCard({ doa, children }: { doa: DoaQuran; children?: React.ReactNode }) {
  const [teks, setTeks] = useState<{ arab: string; terjemahan: string; ref: string }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all(doa.referensi.map((r) => surahOnce(r.surah)))
      .then((surah) => {
        if (!active) return;
        setTeks(
          doa.referensi.map((r, i) => {
            const ay = surah[i].ayat.find((a) => a.numberInSurah === r.ayat);
            return {
              arab: ay?.arab ?? "",
              terjemahan: ay?.terjemahan ?? "",
              ref: `QS ${surah[i].info.englishName}: ${r.ayat}`,
            };
          })
        );
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : "Ayat gagal dimuat.");
      });
    return () => {
      active = false;
    };
  }, [doa, attempt]);

  if (error) return <ErrorCard message={error} onRetry={() => { setError(null); setAttempt((a) => a + 1); }} />;
  if (!teks) return <LoadingCard title="Memuat ayat dari Al-Qur'an…" />;

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold">{doa.judul}</p>
          {children}
        </div>
        {teks.map((t, i) => (
          <div key={i} className="space-y-2 border-t border-border pt-3 first:border-0 first:pt-0">
            <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[2.2]">{t.arab}</p>
            <p className="text-sm">{t.terjemahan}</p>
            <p className="text-xs text-muted-foreground">{t.ref}</p>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Sumber: {doa.sumber}. Teks dari Al-Quran Cloud, terjemahan Kemenag RI.</p>
      </CardContent>
    </Card>
  );
}

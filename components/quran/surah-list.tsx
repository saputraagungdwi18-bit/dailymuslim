"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { fetchDaftarSurah, type SurahInfo } from "@/lib/quran-api";

export function SurahList() {
  const [surah, setSurah] = useState<SurahInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(null);
    fetchDaftarSurah()
      .then((data) => active && setSurah(data))
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : "Daftar surah gagal dimuat."));
    return () => {
      active = false;
    };
  }, [attempt]);

  const hasil = useMemo(() => {
    if (!surah) return [];
    const k = q.trim().toLowerCase();
    if (!k) return surah;
    return surah.filter(
      (s) =>
        String(s.number) === k ||
        s.englishName.toLowerCase().includes(k) ||
        s.englishNameTranslation.toLowerCase().includes(k) ||
        s.name.includes(q.trim())
    );
  }, [surah, q]);

  if (error) return <ErrorCard message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  if (!surah) return <LoadingCard title="Memuat daftar surah…" />;

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <span className="sr-only">Cari surah</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari surah: nomor, nama, atau arti"
          className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      {hasil.length === 0 ? (
        <EmptyState title="Surah tidak ditemukan" description="Coba kata lain atau nomor surah." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {hasil.map((s) => (
            <Link key={s.number} href={`/quran/${s.number}`} className="block">
              <Card className="transition-colors hover:border-primary/60">
                <CardContent className="flex items-center gap-4 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tile-green font-mono text-sm font-semibold">
                    {s.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.englishName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.englishNameTranslation} · {s.numberOfAyahs} ayat
                    </p>
                  </div>
                  <span className="shrink-0 font-arabic text-xl">{s.name}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

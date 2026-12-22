"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorCard, LoadingCard } from "@/components/page-states";
import { saveQuranProgress } from "@/app/actions/quran";
import { fetchDaftarSurah, fetchSurahLengkap, type SurahLengkap } from "@/lib/quran-api";
import { cn } from "@/lib/utils";

const UKURAN_KEY = "muslim-daily:ukuran-huruf"; // preferensi tampilan saja, bukan data ibadah
const UKURAN: Record<string, string> = { kecil: "text-2xl", sedang: "text-3xl", besar: "text-4xl" };

export function QuranReader({ nomor, loggedIn }: { nomor: number; loggedIn: boolean }) {
  const [data, setData] = useState<SurahLengkap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [ukuran, setUkuran] = useState<keyof typeof UKURAN>("sedang");
  const [aktif, setAktif] = useState<number | null>(null); // nomor ayat yang sedang diputar
  const [pesan, setPesan] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const v = localStorage.getItem(UKURAN_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (v && v in UKURAN) setUkuran(v as keyof typeof UKURAN);
    } catch {
      // Penyimpanan lokal tidak tersedia: pakai ukuran default.
    }
  }, []);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(null);
    Promise.all([fetchDaftarSurah(), fetchSurahLengkap(nomor)])
      .then(([daftar, lengkap]) => {
        if (!active) return;
        const info = daftar.find((s) => s.number === nomor);
        setData({ ...lengkap, info: { ...lengkap.info, ...info } });
      })
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : "Surah gagal dimuat."));
    return () => {
      active = false;
    };
  }, [nomor, attempt]);

  useEffect(() => () => audio.current?.pause(), []);

  function gantiUkuran(u: keyof typeof UKURAN) {
    setUkuran(u);
    try {
      localStorage.setItem(UKURAN_KEY, u);
    } catch {
      // abaikan
    }
  }

  async function tandai(ayat: number) {
    if (!loggedIn) {
      setPesan("Masuk untuk menyimpan ayat terakhir yang dibaca.");
      return;
    }
    const res = await saveQuranProgress(nomor, ayat);
    setPesan(res.ok ? `Tersimpan: ${data?.info.englishName} ayat ${ayat}.` : res.error);
  }

  function putar(index: number) {
    if (!data) return;
    const ay = data.ayat[index];
    if (!ay?.audio) {
      setPesan("Audio untuk ayat ini belum tersedia.");
      return;
    }
    audio.current?.pause();
    const el = new Audio(ay.audio);
    audio.current = el;
    setAktif(ay.numberInSurah);
    el.onended = () => {
      if (index + 1 < data.ayat.length) putar(index + 1);
      else setAktif(null);
    };
    el.play().catch(() => setPesan("Audio gagal diputar. Periksa koneksi atau izinkan pemutaran audio."));
    if (loggedIn) void saveQuranProgress(nomor, ay.numberInSurah);
  }

  function jeda() {
    audio.current?.pause();
    setAktif(null);
  }

  if (error) return <ErrorCard message={error} onRetry={() => setAttempt((a) => a + 1)} />;
  if (!data) return <LoadingCard title="Memuat surah…" />;

  const idx = aktif === null ? -1 : data.ayat.findIndex((a) => a.numberInSurah === aktif);

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <Link href="/quran" className="text-sm text-muted-foreground hover:text-foreground">← Semua surah</Link>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{data.info.englishName}</h1>
            <p className="text-sm text-muted-foreground">{data.info.englishNameTranslation} · {data.ayat.length} ayat</p>
          </div>
          <span className="font-arabic text-2xl">{data.info.name}</span>
        </div>
      </header>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-4">
          <Button variant="outline" onClick={() => putar(Math.max(0, idx - 1))} disabled={idx <= 0} aria-label="Ayat sebelumnya">
            <ChevronLeft className="size-4" />
          </Button>
          {aktif !== null ? (
            <Button onClick={jeda} aria-label="Jeda">
              <Pause className="size-4" /> Jeda
            </Button>
          ) : (
            <Button onClick={() => putar(0)} aria-label="Putar dari awal">
              <Play className="size-4" /> Putar
            </Button>
          )}
          <Button variant="outline" onClick={() => putar(Math.min(data.ayat.length - 1, idx + 1))} disabled={idx >= data.ayat.length - 1} aria-label="Ayat berikutnya">
            <ChevronRight className="size-4" />
          </Button>
          <div className="ml-auto flex items-center gap-1 rounded-xl border border-border p-1">
            <Type className="mx-2 size-4 text-muted-foreground" />
            {(["kecil", "sedang", "besar"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => gantiUkuran(u)}
                aria-pressed={ukuran === u}
                className={cn("rounded-lg px-3 py-1 text-xs capitalize", ukuran === u ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
              >
                {u}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {pesan && <p role="status" className="text-sm text-muted-foreground">{pesan}</p>}

      <ol className="space-y-3">
        {data.ayat.map((ay, i) => (
          <li key={ay.numberInSurah}>
            <Card className={cn(aktif === ay.numberInSurah && "border-primary ring-2 ring-primary/30")}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-muted font-mono text-xs">{ay.numberInSurah}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => putar(i)} className="text-xs text-primary hover:underline" disabled={!ay.audio}>
                      Dengarkan
                    </button>
                    <button type="button" onClick={() => tandai(ay.numberInSurah)} className="text-xs text-primary hover:underline">
                      Tandai terakhir dibaca
                    </button>
                  </div>
                </div>
                <p dir="rtl" lang="ar" className={cn("font-arabic leading-[2.2]", UKURAN[ukuran])}>{ay.arab}</p>
                {ay.terjemahan && <p className="text-sm leading-relaxed text-muted-foreground">{ay.terjemahan}</p>}
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

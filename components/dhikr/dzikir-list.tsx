"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DzikirCard } from "@/components/dhikr/dzikir-card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { Card, CardContent } from "@/components/ui/card";
import { useNow } from "@/hooks/use-now";
import { loadDhikrProgress } from "@/app/actions/dhikr";
import { dateKey } from "@/lib/prayer";
import type { Dzikir } from "@/lib/data/dhikr";
import { BookOpen } from "lucide-react";

type LoadState = {
  status: "idle" | "loading" | "ready" | "error";
  progress: Record<string, number>;
  error?: string;
};

export function DzikirList({ items, loggedIn }: { items: Dzikir[]; loggedIn: boolean }) {
  const now = useNow(60_000);
  const tanggal = now ? dateKey(now) : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: "idle", progress: {} });

  useEffect(() => {
    if (!loggedIn || !tanggal) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ status: "loading", progress: {} });
    loadDhikrProgress(tanggal).then((res) => {
      if (!active) return;
      if (!res.ok) {
        setState({ status: "error", progress: {}, error: res.error });
        return;
      }
      const progress: Record<string, number> = {};
      for (const r of res.rows) progress[r.dzikir_key] = r.jumlah;
      setState({ status: "ready", progress });
    });
    return () => {
      active = false;
    };
  }, [loggedIn, tanggal, attempt]);

  if (!loggedIn) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">Masuk agar hitungan zikir Anda tersimpan dan tetap ada setelah login ulang.</p>
            <Link
              href="/masuk"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Masuk
            </Link>
          </CardContent>
        </Card>
        {items.map((item) => (
          <DzikirCard key={item.id} item={item} tanggal="" initial={0} enabled={false} />
        ))}
      </div>
    );
  }

  if (!tanggal || state.status === "idle" || state.status === "loading") {
    return <LoadingCard title="Memuat progres hari ini…" />;
  }
  if (state.status === "error") {
    return <ErrorCard message={state.error ?? "Progres gagal dimuat."} onRetry={() => setAttempt((a) => a + 1)} />;
  }
  if (items.length === 0) {
    return <EmptyState icon={BookOpen} title="Belum ada zikir" description="Daftar zikir untuk kategori ini belum tersedia." />;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <DzikirCard
          key={`${tanggal}:${item.id}`}
          item={item}
          tanggal={tanggal}
          initial={state.progress[item.id] ?? 0}
          enabled
        />
      ))}
    </div>
  );
}

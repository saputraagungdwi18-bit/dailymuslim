"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Repeat } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { useNow } from "@/hooks/use-now";
import { loadDhikrProgress } from "@/app/actions/dhikr";
import { ringkasanZikir, type ProgressItem } from "@/lib/dhikr";
import { dateKey } from "@/lib/prayer";
import { KATEGORI_LABEL, type Kategori } from "@/lib/data/dhikr";

type State =
  | { status: "idle" | "loading" }
  | { status: "ready"; progress: Record<string, ProgressItem> }
  | { status: "error"; error: string };

// Ringkasan zikir hari ini untuk dashboard. Tanpa data, tampilkan empty state, bukan angka.
export function DhikrSummary() {
  const now = useNow(60_000);
  const tanggal = now ? dateKey(now) : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "idle" });

  useEffect(() => {
    if (!tanggal) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ status: "loading" });
    loadDhikrProgress(tanggal).then((res) => {
      if (!active) return;
      if (!res.ok) {
        setState({ status: "error", error: res.error });
        return;
      }
      const progress: Record<string, ProgressItem> = {};
      for (const r of res.rows) progress[r.dzikir_key] = { jumlah: r.jumlah, target: r.target };
      setState({ status: "ready", progress });
    });
    return () => {
      active = false;
    };
  }, [tanggal, attempt]);

  const header = (
    <CardHeader>
      <CardTitle>Ringkasan zikir hari ini</CardTitle>
      <CardDescription>Kategori yang sudah mencapai target</CardDescription>
    </CardHeader>
  );

  if (state.status === "error") {
    return (
      <Card>
        {header}
        <CardContent>
          <ErrorCard message={state.error} onRetry={() => setAttempt((a) => a + 1)} />
        </CardContent>
      </Card>
    );
  }
  if (state.status !== "ready") {
    return <LoadingCard title="Memuat ringkasan zikir…" />;
  }

  const r = ringkasanZikir(state.progress);
  if (!r.adaData) {
    return (
      <Card>
        {header}
        <CardContent>
          <EmptyState
            icon={Repeat}
            title="Belum ada zikir tercatat hari ini"
            description="Mulai dari halaman Zikir untuk mencatat hitungan Anda."
          />
          <div className="flex justify-center pt-2">
            <Link href="/zikir" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              Buka halaman Zikir
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      {header}
      <CardContent className="space-y-3">
        {r.selesai.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sudah ada hitungan hari ini, belum ada kategori yang selesai.</p>
        ) : (
          <ul className="space-y-2">
            {r.selesai.map((k: Kategori) => (
              <li key={k} className="flex items-center gap-2 text-sm font-medium text-primary">
                <CheckCircle2 className="size-4" />
                {KATEGORI_LABEL[k]} selesai
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          {r.selesai.length} dari 3 kategori utama selesai (pagi, petang, setelah salat).
        </p>
      </CardContent>
    </Card>
  );
}

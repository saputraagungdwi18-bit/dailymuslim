"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDhikrCounter } from "@/components/dhikr/use-dhikr-counter";
import { persen } from "@/lib/dhikr";
import { KATEGORI_LABEL, type Dzikir } from "@/lib/data/dhikr";
import { cn } from "@/lib/utils";

export function DzikirCard({
  item,
  tanggal,
  initial,
  enabled,
}: {
  item: Dzikir;
  tanggal: string;
  initial: number;
  enabled: boolean;
}) {
  const target = item.target_default;
  const { jumlah, tambah, reset, status, error } = useDhikrCounter({
    dzikirKey: item.id,
    tanggal,
    initial,
    enabled,
  });
  const selesai = jumlah >= target;
  const p = persen(jumlah, target);

  return (
    <Card className={cn(selesai && "border-primary/60")}>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {item.kategori.map((k) => (
            <span key={k} className="rounded-full bg-muted px-2 py-0.5">
              {KATEGORI_LABEL[k]}
            </span>
          ))}
        </div>

        <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-loose md:text-3xl">
          {item.teks_arab}
        </p>
        <p className="text-sm italic text-muted-foreground">{item.transliterasi}</p>
        <p className="text-sm">{item.terjemahan_id}</p>
        <p className="text-xs text-muted-foreground">Sumber: {item.sumber}</p>

        {item.catatan_verifikasi && (
          <p className="rounded-xl border border-accent/50 bg-accent/10 px-3 py-2 text-xs">
            Perlu verifikasi: {item.catatan_verifikasi}
          </p>
        )}

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-mono tabular-nums">
              {jumlah} / {target}
            </span>
            {selesai ? (
              <span className="flex items-center gap-1 font-medium text-primary">
                <CheckCircle2 className="size-4" /> Target tercapai
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">{p}%</span>
            )}
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={target}
            aria-valuenow={Math.min(jumlah, target)}
            aria-label={`Progres ${item.id}`}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${p}%` }} />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={tambah}
              disabled={!enabled}
              className="flex min-h-14 flex-1 items-center justify-center rounded-2xl bg-primary px-6 text-lg font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
              aria-label={`Tambah satu hitungan ${item.id}`}
            >
              +1
            </button>
            <Button variant="outline" onClick={reset} disabled={!enabled || jumlah === 0} aria-label="Reset hitungan">
              <RotateCcw className="size-4" />
              Reset
            </Button>
          </div>

          <p className="min-h-4 text-xs text-muted-foreground" aria-live="polite">
            {!enabled && "Masuk untuk menyimpan progres."}
            {enabled && status === "saving" && "Menyimpan…"}
            {enabled && status === "saved" && "Tersimpan."}
            {enabled && status === "error" && <span className="text-destructive">{error}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

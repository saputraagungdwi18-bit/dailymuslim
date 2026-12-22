"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { saveIbadah } from "@/app/actions/tracker";
import { jenisInfo, type JenisId } from "@/lib/tracker";
import { cn } from "@/lib/utils";

// Satu baris catatan hari ini. Perubahan disimpan segera; jika gagal, nilai dikembalikan.
export function JenisRow({
  jenis,
  tanggal,
  value,
  onChange,
  disabled,
}: {
  jenis: JenisId;
  tanggal: string;
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}) {
  const info = jenisInfo(jenis);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(next: number) {
    if (busy || disabled) return;
    const clamped = Math.min(info.max, Math.max(0, next));
    if (clamped === value) return;
    const previous = value;
    onChange(clamped);
    setBusy(true);
    setError(null);
    const res = await saveIbadah({ jenis, tanggal, jumlah: clamped });
    setBusy(false);
    if (!res.ok) {
      onChange(previous);
      setError(res.error);
    }
  }

  const done = value >= info.max || (info.max === 1 && value > 0);
  const isBinary = info.max === 1;

  return (
    <div className={cn("flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between", done && "border-primary/60")}>
      <div className="min-w-0">
        <p className="text-sm font-medium">{info.label}</p>
        <p className="text-xs text-muted-foreground">{info.hint}</p>
      </div>

      {isBinary ? (
        <button
          type="button"
          role="switch"
          aria-checked={value > 0}
          aria-label={info.label}
          disabled={disabled || busy}
          onClick={() => update(value > 0 ? 0 : 1)}
          className={cn(
            "h-11 min-w-28 rounded-xl px-4 text-sm font-medium transition-colors disabled:opacity-50",
            value > 0 ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted"
          )}
        >
          {value > 0 ? "Sudah" : "Belum"}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => update(value - 1)}
            disabled={disabled || busy || value <= 0}
            aria-label={`Kurangi ${info.label}`}
            className="grid size-11 place-items-center rounded-xl border border-border hover:bg-muted disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <span className="min-w-16 text-center font-mono text-base tabular-nums">
            {value} / {info.max}
          </span>
          <button
            type="button"
            onClick={() => update(value + 1)}
            disabled={disabled || busy || value >= info.max}
            aria-label={`Tambah ${info.label}`}
            className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-xs text-destructive sm:basis-full">{error}</p>}
    </div>
  );
}

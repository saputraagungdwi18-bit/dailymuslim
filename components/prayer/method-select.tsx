"use client";

import { useState } from "react";
import { METHODS, getMethod } from "@/lib/methods";

export function MethodSelect({ value, onChange }: { value: string; onChange: (key: string) => Promise<string | null> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = getMethod(value);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium" htmlFor="metode">
        Metode perhitungan
      </label>
      <select
        id="metode"
        value={value}
        disabled={busy}
        onChange={async (e) => {
          setBusy(true);
          setError(null);
          const err = await onChange(e.target.value);
          setError(err);
          setBusy(false);
        }}
        className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
      >
        {METHODS.map((m) => (
          <option key={m.key} value={m.key}>
            {m.label}
          </option>
        ))}
      </select>
      {selected && <p className="text-xs text-muted-foreground">Sudut: {selected.note}. Kemenag RI adalah metode resmi untuk Indonesia.</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

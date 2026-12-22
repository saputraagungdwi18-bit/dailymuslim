"use client";

import { useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/lib/cities";
import type { LocationValue } from "@/types/prayer";

interface Props {
  current: LocationValue | null;
  onChange: (loc: LocationValue) => Promise<string | null>;
}

export function LocationPicker({ current, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCityId =
    CITIES.find(
      (c) => current && Math.abs(c.latitude - current.latitude) < 1e-4 && Math.abs(c.longitude - current.longitude) < 1e-4
    )?.id ?? "";

  async function apply(loc: LocationValue) {
    setBusy(true);
    setError(null);
    const err = await onChange(loc);
    setError(err);
    setBusy(false);
  }

  function detect() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser ini tidak mendukung deteksi lokasi. Pilih kota secara manual.");
      return;
    }
    setBusy(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        apply({
          name: "Lokasi saya (GPS)",
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
        }),
      (err) => {
        setBusy(false);
        setError(
          err.code === 1
            ? "Izin lokasi ditolak. Pilih kota secara manual di bawah."
            : "Lokasi tidak bisa dideteksi. Pilih kota secara manual di bawah."
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 }
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={detect} disabled={busy}>
          <LocateFixed className="size-4" />
          {busy ? "Memproses…" : "Deteksi lokasi"}
        </Button>
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
          <MapPin className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Pilih kota</span>
          <select
            value={selectedCityId}
            disabled={busy}
            onChange={(e) => {
              const city = CITIES.find((c) => c.id === e.target.value);
              if (city) apply({ name: city.name, latitude: city.latitude, longitude: city.longitude });
            }}
            className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="" disabled>
              {current ? current.name : "Pilih kota…"}
            </option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

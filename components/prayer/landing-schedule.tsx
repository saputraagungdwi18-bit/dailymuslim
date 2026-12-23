"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationPicker } from "@/components/prayer/location-picker";
import { PrayerToday } from "@/components/prayer/prayer-today";
import { usePrayer } from "@/components/prayer/schedule-provider";

// Jadwal salat untuk pengunjung yang belum masuk. Lokasi tamu hanya disimpan di perangkat.
export function LandingSchedule() {
  const { location, setLocation } = usePrayer();

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Jadwal salat hari ini</CardTitle>
          <CardDescription>Tidak perlu masuk untuk melihat jadwal. Pilih lokasi Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <LocationPicker current={location} onChange={setLocation} />
        </CardContent>
      </Card>

      {location && <PrayerToday locationName={location.name} />}

      <Link
        href="/jadwal"
        className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium hover:bg-muted"
      >
        Lihat jadwal 7 hari dan pengingat
        <ArrowRight className="size-4" />
      </Link>
    </section>
  );
}

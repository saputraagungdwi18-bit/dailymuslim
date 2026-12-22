"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationPicker } from "@/components/prayer/location-picker";
import { MethodSelect } from "@/components/prayer/method-select";
import { PrayerToday } from "@/components/prayer/prayer-today";
import { WeekSchedule } from "@/components/prayer/week-schedule";
import { ReminderSettings } from "@/components/prayer/reminder-settings";
import { usePrayer } from "@/components/prayer/schedule-provider";

// Halaman Jadwal: lokasi, metode, jadwal hari ini, jadwal 7 hari, dan pengingat.
export function PrayerCenter() {
  const { location, setLocation, method, setMethod, canPersist } = usePrayer();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Jadwal Salat</h1>
        <p className="text-sm text-muted-foreground">
          {location ? `Lokasi: ${location.name}` : "Pilih lokasi untuk melihat jadwal."}
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Lokasi</CardTitle>
          <CardDescription>
            {canPersist
              ? "Lokasi disimpan ke akun Anda."
              : "Anda belum masuk. Lokasi hanya disimpan di perangkat ini, bukan di akun."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <LocationPicker current={location} onChange={setLocation} />
          <MethodSelect value={method} onChange={setMethod} />
        </CardContent>
      </Card>

      {location ? (
        <>
          <PrayerToday locationName={location.name} />
          <WeekSchedule />
        </>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Jadwal salat akan tampil setelah Anda memilih lokasi di atas.
          </CardContent>
        </Card>
      )}

      <ReminderSettings />
    </div>
  );
}

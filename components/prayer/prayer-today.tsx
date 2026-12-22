"use client";

import { CloudSun, Moon, Sun, Sunrise, Sunset, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorCard, LoadingCard } from "@/components/page-states";
import { usePrayer, timingsFor } from "@/components/prayer/schedule-provider";
import { formatCountdown, getNextPrayer } from "@/lib/prayer";
import { cn } from "@/lib/utils";
import { PRAYER_LABEL, PRAYER_ORDER, type PrayerKey } from "@/types/prayer";

const PRAYER_ICON: Record<PrayerKey, LucideIcon> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: CloudSun,
  Maghrib: Sunset,
  Isha: Moon,
};

// Kartu countdown dan grid jadwal hari ini. Semua data diambil dari provider yang sama.
export function PrayerToday({ locationName }: { locationName: string }) {
  const { now, todayKey, tomorrowKey, schedule, retry } = usePrayer();

  if (!now || !todayKey || !tomorrowKey || schedule.status === "idle" || schedule.status === "loading") {
    return <LoadingCard title="Memuat jadwal salat…" />;
  }
  if (schedule.status === "error") {
    return <ErrorCard message={schedule.error ?? "Jadwal salat belum tersedia."} onRetry={retry} />;
  }

  const today = timingsFor(schedule, todayKey);
  const tomorrow = timingsFor(schedule, tomorrowKey);
  if (!today) {
    return <ErrorCard message="Jadwal hari ini tidak ditemukan dari layanan." onRetry={retry} />;
  }

  const next = getNextPrayer(today, now, tomorrow);
  if (!next) {
    return <ErrorCard message="Jadwal besok belum tersedia. Coba muat ulang." onRetry={retry} />;
  }

  const remaining = next.at.getTime() - now.getTime();
  const nextLabel = next.isTomorrow ? `${PRAYER_LABEL[next.key]} besok` : PRAYER_LABEL[next.key];
  const nextTime = next.isTomorrow ? tomorrow?.Fajr : today[next.key];

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
        <CardContent className="relative flex flex-col gap-2 p-6">
          <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full border border-accent/40" />
          <p className="text-sm opacity-80">Menuju {nextLabel}</p>
          <p className="font-mono text-4xl font-semibold tabular-nums md:text-5xl">{formatCountdown(remaining)}</p>
          <p className="text-sm opacity-80">
            Pukul {nextTime} · {locationName}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {PRAYER_ORDER.map((key) => {
          const Icon = PRAYER_ICON[key];
          const isNext = !next.isTomorrow && next.key === key;
          return (
            <Card key={key} className={cn("p-4", isNext && "border-accent ring-2 ring-accent/60")}>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-sm">{PRAYER_LABEL[key]}</span>
                <Icon className="size-4" />
              </div>
              <p className="mt-2 font-mono text-xl font-semibold tabular-nums">{today[key]}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

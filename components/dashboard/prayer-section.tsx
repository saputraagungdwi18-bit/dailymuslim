"use client";

import Link from "next/link";
import { ChevronRight, Clock, CloudSun, MapPin, Moon, Sun, Sunrise, Sunset, type LucideIcon } from "lucide-react";
import { ErrorCard, LoadingCard } from "@/components/page-states";
import { timingsFor, usePrayer } from "@/components/prayer/schedule-provider";
import { formatHijri, formatMasehi } from "@/lib/dates";
import { formatCountdown, getNextPrayer } from "@/lib/prayer";
import { cn } from "@/lib/utils";
import { PRAYER_LABEL, PRAYER_ORDER, type PrayerKey } from "@/types/prayer";

const ICON: Record<PrayerKey, LucideIcon> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: CloudSun,
  Maghrib: Sunset,
  Isha: Moon,
};

// Warna kartu mengikuti referensi: biru untuk Subuh, Magrib, dan Isya; kuning untuk Zuhur dan Asar.
const TILE: Record<PrayerKey, string> = {
  Fajr: "bg-tile-blue",
  Dhuhr: "bg-tile-yellow",
  Asr: "bg-tile-yellow",
  Maghrib: "bg-tile-blue",
  Isha: "bg-tile-blue",
};

// Hero teal dengan salat berikutnya, strip lima waktu, dan kartu pastel per waktu.
export function PrayerSection() {
  const { now, todayKey, tomorrowKey, location, schedule, retry } = usePrayer();

  if (!location) {
    return (
      <Link href="/jadwal" className="flex items-center justify-between rounded-3xl border border-border bg-card p-5 shadow-sm">
        <span className="flex items-center gap-2 text-sm font-medium">
          <MapPin className="size-4 text-primary" /> Pilih lokasi untuk melihat jadwal salat
        </span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>
    );
  }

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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-hero-from to-hero-to p-5 text-white shadow-md">
        <span aria-hidden className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-white/10" />
        <p className="relative text-xs opacity-85">{formatMasehi(now)}</p>
        <p className="relative font-arabic text-sm opacity-85">{formatHijri(now)}</p>

        <div className="relative mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-sm opacity-85">Berikutnya</p>
            <p className="text-2xl font-semibold">{nextLabel}</p>
          </div>
          <p className="font-mono text-3xl font-semibold tabular-nums">{nextTime}</p>
        </div>

        <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium tabular-nums">
          <Clock className="size-3.5" /> {formatCountdown(remaining)}
        </p>

        <div className="relative mt-5 grid grid-cols-5 gap-1 rounded-2xl bg-white/10 p-1.5 text-center text-[11px]">
          {PRAYER_ORDER.map((key) => {
            const active = !next.isTomorrow && next.key === key;
            return (
              <div key={key} className={cn("rounded-xl py-1.5", active && "bg-white font-semibold text-hero-to")}>
                <p>{PRAYER_LABEL[key]}</p>
                <p className="mt-0.5 font-mono tabular-nums">{today[key]}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        {PRAYER_ORDER.map((key) => {
          const Icon = ICON[key];
          return (
            <div key={key} className={cn("relative overflow-hidden rounded-3xl p-4 text-on-tile shadow-sm", TILE[key])}>
              <p className="text-sm font-medium opacity-80">{PRAYER_LABEL[key]}</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{today[key]}</p>
              <Icon aria-hidden className="absolute -bottom-2 -right-2 size-14 opacity-30" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

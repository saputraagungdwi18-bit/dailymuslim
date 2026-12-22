"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { usePrayer, timingsFor } from "@/components/prayer/schedule-provider";
import { parseDateKey, weekKeys } from "@/lib/prayer";
import { cn } from "@/lib/utils";
import { PRAYER_LABEL, PRAYER_ORDER } from "@/types/prayer";
import { CalendarDays } from "lucide-react";

function dayLabel(key: string) {
  return new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(
    parseDateKey(key)
  );
}

// Tabel di desktop dan kartu di mobile. Tabel memakai lebar tetap agar tidak ada scroll horizontal.
export function WeekSchedule() {
  const { todayKey, schedule, retry } = usePrayer();

  if (!todayKey || schedule.status === "idle" || schedule.status === "loading") {
    return <LoadingCard title="Memuat jadwal minggu ini…" />;
  }
  if (schedule.status === "error") {
    return <ErrorCard message={schedule.error ?? "Jadwal belum tersedia."} onRetry={retry} />;
  }

  const days = weekKeys(todayKey).map((key) => ({ key, timings: timingsFor(schedule, key) }));
  if (!days.some((d) => d.timings)) {
    return (
      <Card>
        <CardContent>
          <EmptyState icon={CalendarDays} title="Jadwal minggu ini belum tersedia" description="Muat ulang halaman atau coba lagi nanti." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Jadwal 7 hari</CardTitle>
        <CardDescription>Dimulai dari hari ini</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Desktop: tabel dengan lebar tetap */}
        <div className="hidden md:block">
          <table className="w-full table-fixed text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="w-[26%] py-2 font-medium">Tanggal</th>
                {PRAYER_ORDER.map((p) => (
                  <th key={p} className="py-2 font-medium">{PRAYER_LABEL[p]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map(({ key, timings }) => (
                <tr key={key} className={cn("border-b border-border/60", key === todayKey && "bg-muted/60 font-medium")}>
                  <td className="py-2.5">{dayLabel(key)}</td>
                  {PRAYER_ORDER.map((p) => (
                    <td key={p} className="py-2.5 font-mono tabular-nums">{timings?.[p] ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: daftar kartu */}
        <div className="space-y-3 md:hidden">
          {days.map(({ key, timings }) => (
            <div key={key} className={cn("rounded-xl border border-border p-3", key === todayKey && "border-primary")}>
              <p className="mb-2 text-sm font-medium">
                {dayLabel(key)}
                {key === todayKey && <span className="ml-2 text-xs text-primary">Hari ini</span>}
              </p>
              <div className="grid grid-cols-5 gap-1 text-center text-xs">
                {PRAYER_ORDER.map((p) => (
                  <div key={p}>
                    <p className="text-muted-foreground">{PRAYER_LABEL[p]}</p>
                    <p className="mt-0.5 font-mono tabular-nums">{timings?.[p] ?? "—"}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

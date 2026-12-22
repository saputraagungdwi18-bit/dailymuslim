import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { ScheduleProvider } from "@/components/prayer/schedule-provider";
import { loadPrayerContext } from "@/lib/session";

// Halaman publik (misalnya Jadwal). Tamu bisa memakai jadwal dengan lokasi di perangkat.
async function Shell({ children }: { children: React.ReactNode }) {
  const ctx = await loadPrayerContext();
  return (
    <ScheduleProvider
      initialLocation={ctx.initialLocation}
      initialMethod={ctx.initialMethod}
      initialReminders={ctx.reminders}
      canPersist={!!ctx.user}
    >
      <AppShell guest={!ctx.user}>{children}</AppShell>
    </ScheduleProvider>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

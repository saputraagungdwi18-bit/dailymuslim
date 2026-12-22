import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ScheduleProvider } from "@/components/prayer/schedule-provider";
import { ThemeSync } from "@/components/theme-sync";
import { loadPrayerContext } from "@/lib/session";

// Shell (sidebar dan navigasi) dirender langsung, tanpa menunggu sesi.
// Pembacaan sesi dibungkus Suspense agar perpindahan halaman tidak menunggu data di layout.
async function Session({ children }: { children: React.ReactNode }) {
  const ctx = await loadPrayerContext();
  if (ctx.configured && !ctx.user) redirect("/masuk");

  return (
    <ScheduleProvider
      initialLocation={ctx.initialLocation}
      initialMethod={ctx.initialMethod}
      initialReminders={ctx.reminders}
      canPersist={!!ctx.user}
    >
      <ThemeSync tema={ctx.initialTema} />
      {children}
    </ScheduleProvider>
  );
}

function ContentSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Memuat halaman">
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      <div className="h-40 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    // AppShell memakai usePathname, jadi dibungkus Suspense agar prerender tidak gagal.
    <Suspense fallback={<div className="min-h-dvh" />}>
      <AppShell>
        <Suspense fallback={<ContentSkeleton />}>
          <Session>{children}</Session>
        </Suspense>
      </AppShell>
    </Suspense>
  );
}

import { ScheduleProvider } from "@/components/prayer/schedule-provider";
import { DEFAULT_METHOD } from "@/lib/methods";

// Halaman masuk dan daftar punya provider jadwal sendiri, sehingga jadwal salat bisa ditampilkan
// sebelum login. Tamu memilih lokasi, dan lokasi itu hanya disimpan di perangkat.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ScheduleProvider initialLocation={null} initialMethod={DEFAULT_METHOD} initialReminders={[]} canPersist={false}>
      <div className="min-h-dvh bg-background px-4 py-10">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary font-arabic text-xl text-primary-foreground">
              م
            </span>
            <h1 className="text-xl font-semibold">Muslim Daily</h1>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">{children}</div>
        </div>
      </div>
    </ScheduleProvider>
  );
}

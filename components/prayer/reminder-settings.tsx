"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePrayer } from "@/components/prayer/schedule-provider";
import { PRAYER_LABEL, PRAYER_ORDER, REMINDER_MINUTES, type PrayerKey, type ReminderSetting } from "@/types/prayer";

function fromSaved(saved: ReminderSetting[]): ReminderSetting[] {
  return PRAYER_ORDER.map((salat) => saved.find((s) => s.salat === salat) ?? { salat, aktif: false, menitSebelum: 0 });
}

export function ReminderSettings() {
  const { reminders, canPersist, saveReminders, notificationPermission, requestNotificationPermission } = usePrayer();
  const [rows, setRows] = useState<ReminderSetting[]>(() => fromSaved(reminders));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function update(salat: PrayerKey, patch: Partial<ReminderSetting>) {
    setRows((prev) => prev.map((r) => (r.salat === salat ? { ...r, ...patch } : r)));
    setMessage(null);
  }

  async function toggle(salat: PrayerKey, aktif: boolean) {
    // Izin notifikasi diminta saat pengguna mengaktifkan pengingat, bukan saat halaman dibuka.
    if (aktif && notificationPermission === "default") {
      await requestNotificationPermission();
    }
    update(salat, { aktif });
  }

  async function save() {
    setBusy(true);
    setMessage(null);
    const err = await saveReminders(rows);
    setBusy(false);
    setMessage(err ? { kind: "error", text: err } : { kind: "ok", text: "Pengaturan pengingat tersimpan." });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellRing className="size-4" /> Pengingat salat
        </CardTitle>
        <CardDescription>
          Pengingat berbunyi hanya selama aplikasi ini terbuka di browser. Jika tab ditutup atau perangkat dalam mode hemat daya, pengingat tidak akan muncul.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notificationPermission === "denied" && (
          <p className="text-sm text-destructive">
            Notifikasi diblokir di browser. Izinkan notifikasi untuk situs ini di pengaturan browser, lalu coba lagi.
          </p>
        )}
        {notificationPermission === "unsupported" && (
          <p className="text-sm text-muted-foreground">Browser ini tidak mendukung notifikasi.</p>
        )}
        {!canPersist && (
          <p className="text-sm text-muted-foreground">Masuk terlebih dahulu untuk mengatur dan menyimpan pengingat.</p>
        )}

        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.salat} className="flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={r.aktif}
                  disabled={!canPersist || busy}
                  onChange={(e) => toggle(r.salat, e.target.checked)}
                  className="size-4 accent-[var(--color-primary)]"
                />
                {PRAYER_LABEL[r.salat]}
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Ingatkan
                <select
                  value={r.menitSebelum}
                  disabled={!canPersist || !r.aktif || busy}
                  onChange={(e) => update(r.salat, { menitSebelum: Number(e.target.value) })}
                  className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground"
                  aria-label={`Menit sebelum ${PRAYER_LABEL[r.salat]}`}
                >
                  {REMINDER_MINUTES.map((m) => (
                    <option key={m} value={m}>
                      {m === 0 ? "saat waktunya" : `${m} menit sebelum`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </div>

        {message && (
          <p role={message.kind === "error" ? "alert" : "status"} className={message.kind === "error" ? "text-sm text-destructive" : "text-sm text-primary"}>
            {message.text}
          </p>
        )}
        <Button onClick={save} disabled={!canPersist || busy}>
          {busy ? "Menyimpan…" : "Simpan pengingat"}
        </Button>
      </CardContent>
    </Card>
  );
}

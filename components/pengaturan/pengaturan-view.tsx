"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { LogOut } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/auth/profile-form";
import { LocationPicker } from "@/components/prayer/location-picker";
import { MethodSelect } from "@/components/prayer/method-select";
import { ReminderSettings } from "@/components/prayer/reminder-settings";
import { usePrayer } from "@/components/prayer/schedule-provider";
import { saveTheme } from "@/app/actions/prefs";
import { signOut } from "@/app/actions/auth";
import { InstallButton } from "@/components/pwa/install-button";

const TEMA_OPTIONS = [
  { value: "system", label: "Ikuti sistem" },
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
];

export function PengaturanView({ nama, email, tema }: { nama: string; email: string; tema: string }) {
  const { location, setLocation, method, setMethod } = usePrayer();
  const { setTheme } = useTheme();
  const [temaValue, setTemaValue] = useState(tema);
  const [temaError, setTemaError] = useState<string | null>(null);

  async function onTemaChange(value: string) {
    setTemaValue(value);
    setTemaError(null);
    setTheme(value);
    const res = await saveTheme(value);
    if (!res.ok) setTemaError(res.error);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
        <p className="text-sm text-muted-foreground">Semua preferensi Anda di satu tempat.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
          <CardDescription>Nama yang ditampilkan di salam Beranda</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium">Email</p>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
          <ProfileForm defaultNama={nama} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lokasi dan jadwal salat</CardTitle>
          <CardDescription>Lokasi disimpan ke akun Anda dan dipakai untuk jadwal salat.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <LocationPicker current={location} onChange={setLocation} />
          <MethodSelect value={method} onChange={setMethod} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tampilan</CardTitle>
          <CardDescription>Tema tersimpan di akun dan dipakai saat Anda membuka aplikasi.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="block text-sm font-medium" htmlFor="tema">Tema</label>
          <select
            id="tema"
            value={temaValue}
            onChange={(e) => onTemaChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            {TEMA_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {temaError && <p role="alert" className="text-sm text-destructive">{temaError}</p>}
        </CardContent>
      </Card>

      <ReminderSettings />

      <Card>
        <CardHeader>
          <CardTitle>Pasang aplikasi</CardTitle>
          <CardDescription>Tambahkan Muslim Daily ke layar utama agar bisa dibuka seperti aplikasi.</CardDescription>
        </CardHeader>
        <CardContent>
          <InstallButton />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Akun</CardTitle>
          <CardDescription>Keluar dari akun di perangkat ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted"
            >
              <LogOut className="size-4" />
              Keluar
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

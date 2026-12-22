import { Suspense } from "react";
import { DoaView } from "@/components/doa/doa-view";
import { getCurrentUser } from "@/lib/auth";

async function Konten() {
  const { user } = await getCurrentUser();
  return <DoaView loggedIn={!!user} />;
}

export default function DoaPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Doa Harian</h1>
        <p className="text-sm text-muted-foreground">Sumber Hisnul Muslim. Kategori yang belum diperiksa ditandai.</p>
      </header>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
        <Konten />
      </Suspense>
    </div>
  );
}

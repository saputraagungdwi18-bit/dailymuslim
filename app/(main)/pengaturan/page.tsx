import { Suspense } from "react";
import { PengaturanView } from "@/components/pengaturan/pengaturan-view";
import { getCurrentUser } from "@/lib/auth";

async function PengaturanContent() {
  const { user, profile } = await getCurrentUser();
  return (
    <PengaturanView
      nama={profile?.nama ?? ""}
      email={user?.email ?? ""}
      tema={profile?.tema ?? "system"}
    />
  );
}

export default function PengaturanPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
      <PengaturanContent />
    </Suspense>
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { QuranReader } from "@/components/quran/quran-reader";
import { getCurrentUser } from "@/lib/auth";

async function Konten({ params }: { params: Promise<{ nomor: string }> }) {
  const { nomor } = await params;
  const n = Number(nomor);
  if (!Number.isInteger(n) || n < 1 || n > 114) notFound();
  const { user } = await getCurrentUser();
  return <QuranReader nomor={n} loggedIn={!!user} />;
}

export default function SurahPage({ params }: { params: Promise<{ nomor: string }> }) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
      <Konten params={params} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DzikirList } from "@/components/dhikr/dzikir-list";
import { getCurrentUser } from "@/lib/auth";
import { KATEGORI_DESKRIPSI, KATEGORI_LABEL, KATEGORI_LIST } from "@/lib/data/dhikr";
import { dzikirByKategori, isKategori } from "@/lib/dhikr";

export function generateStaticParams() {
  return KATEGORI_LIST.map((kategori) => ({ kategori }));
}

async function KategoriContent({ params }: { params: Promise<{ kategori: string }> }) {
  const { kategori } = await params;
  if (!isKategori(kategori)) notFound();

  const { user } = await getCurrentUser();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link href="/zikir" className="text-sm text-muted-foreground hover:text-foreground">
          ← Semua kategori
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{KATEGORI_LABEL[kategori]}</h1>
        <p className="text-sm text-muted-foreground">{KATEGORI_DESKRIPSI[kategori]}</p>
      </header>
      <DzikirList items={dzikirByKategori(kategori)} loggedIn={!!user} />
    </div>
  );
}

export default function KategoriZikirPage({ params }: { params: Promise<{ kategori: string }> }) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
      <KategoriContent params={params} />
    </Suspense>
  );
}

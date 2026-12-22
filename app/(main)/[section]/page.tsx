import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SECTION_INFO } from "@/lib/nav";

export function generateStaticParams() {
  return Object.keys(SECTION_INFO).map((section) => ({ section }));
}

async function SectionContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const info = SECTION_INFO[section];
  if (!info) notFound();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{info.title}</h1>
        <p className="text-sm text-muted-foreground">{info.description}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Segera hadir</CardTitle>
          <CardDescription>Halaman ini dibangun pada Fase {info.phase}.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Fitur ini belum tersedia, jadi belum ada data yang ditampilkan.
        </CardContent>
      </Card>
    </div>
  );
}

export default function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
      <SectionContent params={params} />
    </Suspense>
  );
}

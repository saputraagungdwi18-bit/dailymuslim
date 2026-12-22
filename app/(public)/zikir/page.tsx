import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KATEGORI_DESKRIPSI, KATEGORI_LABEL, KATEGORI_LIST } from "@/lib/data/dhikr";
import { dzikirByKategori } from "@/lib/dhikr";

export default function ZikirPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Zikir</h1>
        <p className="text-sm text-muted-foreground">
          Pilih kategori. Teks diambil dari Hisnul Muslim dan perlu diverifikasi sebelum rilis.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {KATEGORI_LIST.map((k) => (
          <Link key={k} href={`/zikir/${k}`} className="block">
            <Card className="h-full transition-colors hover:border-primary/60">
              <CardHeader>
                <CardTitle>{KATEGORI_LABEL[k]}</CardTitle>
                <CardDescription>{KATEGORI_DESKRIPSI[k]}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {dzikirByKategori(k).length} zikir
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

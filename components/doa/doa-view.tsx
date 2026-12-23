"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { loadFavoriteDoa, setFavoriteDoa } from "@/app/actions/doa";
import { DOA, DOA_QURAN, KATEGORI_DOA, type Doa, type DoaQuran, type KategoriDoa } from "@/lib/data/doa";
import { QuranDoaCard } from "@/components/doa/quran-doa-card";
import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";

export function DoaView({ loggedIn }: { loggedIn: boolean }) {
  const [kategori, setKategori] = useState<KategoriDoa>("bangun_tidur");
  const [q, setQ] = useState("");
  const [favorit, setFavorit] = useState<Set<string> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    loadFavoriteDoa().then((res) => {
      if (!active) return;
      if (res.ok) setFavorit(new Set(res.keys));
      else setError(res.error);
    });
    return () => {
      active = false;
    };
  }, [loggedIn]);

  const daftar = useMemo(() => {
    const k = q.trim().toLowerCase();
    return DOA.filter((d) => d.kategori === kategori).filter(
      (d) => !k || d.arti_en.toLowerCase().includes(k) || d.transliterasi.toLowerCase().includes(k) || d.teks_arab.includes(q.trim())
    );
  }, [kategori, q]);

  const daftarQuran = useMemo(() => {
    const k = q.trim().toLowerCase();
    return DOA_QURAN.filter((d) => d.kategori === kategori).filter((d) => !k || d.judul.toLowerCase().includes(k));
  }, [kategori, q]);

  async function toggle(d: Doa) {
    if (!loggedIn) {
      setPesan("Masuk untuk menyimpan doa favorit.");
      return;
    }
    const nextOn = !favorit?.has(d.id);
    setFavorit((s) => {
      const n = new Set(s ?? []);
      if (nextOn) n.add(d.id);
      else n.delete(d.id);
      return n;
    });
    const res = await setFavoriteDoa(d.id, nextOn);
    if (!res.ok) {
      setPesan(res.error);
      setFavorit((s) => {
        const n = new Set(s ?? []);
        if (nextOn) n.delete(d.id);
        else n.add(d.id);
        return n;
      });
    }
  }

  if (error) return <ErrorCard message={error} />;

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {KATEGORI_DOA.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setKategori(k.id)}
            aria-pressed={kategori === k.id}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium",
              kategori === k.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
              !k.tersedia && "opacity-60"
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <span className="sr-only">Cari doa</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari doa"
          className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      {pesan && <p role="status" className="text-sm text-muted-foreground">{pesan}</p>}

      {!KATEGORI_DOA.find((k) => k.id === kategori)?.tersedia ? (
        <Card>
          <CardContent>
            <EmptyState icon={BookOpen} title="Belum tersedia" description="Doa untuk kategori ini belum diambil dari sumber yang diperiksa." />
          </CardContent>
        </Card>
      ) : daftar.length === 0 && daftarQuran.length === 0 ? (
        <EmptyState title="Doa tidak ditemukan" description="Coba kata lain." />
      ) : favorit === null && loggedIn && !error ? (
        <LoadingCard title="Memuat favorit…" />
      ) : (
        <>
        {daftarQuran.map((d: DoaQuran) => (
          <QuranDoaCard key={d.id} doa={d}>
            <FavoriteButton id={d.id} favorit={favorit} onToggle={() => toggle({ id: d.id } as Doa)} />
          </QuranDoaCard>
        ))}
        {daftar.map((d) => (
          <Card key={d.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[2.2]">{d.teks_arab}</p>
                <button
                  type="button"
                  onClick={() => toggle(d)}
                  aria-pressed={!!favorit?.has(d.id)}
                  aria-label={favorit?.has(d.id) ? "Hapus dari favorit" : "Tambah ke favorit"}
                  className="shrink-0 rounded-xl p-2 hover:bg-muted"
                >
                  <Star className={cn("size-5", favorit?.has(d.id) ? "fill-accent text-accent" : "text-muted-foreground")} />
                </button>
              </div>
              {d.transliterasi && <p className="text-sm italic text-muted-foreground">{d.transliterasi}</p>}
              {d.arti_en && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Arti (Inggris)</p>
                  <p className="text-sm">{d.arti_en}</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {d.terjemahan_id ? d.terjemahan_id : "Terjemahan Indonesia belum tersedia."}
              </p>
              <p className="text-xs text-muted-foreground">Sumber: {d.sumber}</p>
              {d.catatan_verifikasi && (
                <p className="rounded-xl border border-accent/50 bg-accent/10 px-3 py-2 text-xs">Perlu verifikasi: {d.catatan_verifikasi}</p>
              )}
            </CardContent>
          </Card>
        ))}
        </>
      )}
    </div>
  );
}

function FavoriteButton({ id, favorit, onToggle }: { id: string; favorit: Set<string> | null; onToggle: () => void }) {
  const on = !!favorit?.has(id);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? "Hapus dari favorit" : "Tambah ke favorit"}
      className="shrink-0 rounded-xl p-2 hover:bg-muted"
    >
      <Star className={cn("size-5", on ? "fill-accent text-accent" : "text-muted-foreground")} />
    </button>
  );
}

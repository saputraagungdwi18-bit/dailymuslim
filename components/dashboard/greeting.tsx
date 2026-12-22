"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { usePrayer } from "@/components/prayer/schedule-provider";

export function Greeting({ name }: { name?: string }) {
  const { location } = usePrayer();
  return (
    <section className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        {name ? (
          <>
            <p className="text-sm text-muted-foreground">Assalamualaikum,</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight">{name}</h1>
          </>
        ) : (
          <h1 className="text-2xl font-semibold tracking-tight">Assalamualaikum</h1>
        )}
      </div>
      {location && (
        <Link
          href="/jadwal"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-muted"
        >
          <MapPin className="size-3.5 text-primary" />
          {location.name}
        </Link>
      )}
    </section>
  );
}

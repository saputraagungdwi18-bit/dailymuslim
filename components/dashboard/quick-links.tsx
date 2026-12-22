import Link from "next/link";
import { ChevronRight, ListChecks, Repeat, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS: { href: string; title: string; desc: string; tile: string; icon: LucideIcon }[] = [
  { href: "/zikir", title: "Zikir", desc: "Pagi, petang, dan setelah salat", tile: "bg-tile-green", icon: Repeat },
  { href: "/tracker", title: "Tracker", desc: "Catat ibadah harian", tile: "bg-tile-pink", icon: ListChecks },
];

// Shortcut ke fitur belajar dan ibadah, seperti "Learning access" di referensi.
export function QuickLinks() {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold">Akses cepat</h2>
      <div className="grid grid-cols-2 gap-3">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn("relative block overflow-hidden rounded-3xl p-4 text-on-tile shadow-sm transition-transform hover:-translate-y-0.5", l.tile)}
          >
            <l.icon aria-hidden className="size-6 opacity-80" />
            <p className="mt-6 text-base font-semibold">{l.title}</p>
            <p className="mt-0.5 text-xs opacity-75">{l.desc}</p>
            <ChevronRight aria-hidden className="absolute right-3 top-3 size-4 opacity-50" />
          </Link>
        ))}
      </div>
    </section>
  );
}

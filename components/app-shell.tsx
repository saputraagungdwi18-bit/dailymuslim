"use client";

import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut } from "@/app/actions/auth";

export function AppShell({ children, guest = false }: { children: React.ReactNode; guest?: boolean }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar: desktop */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card/80 p-4 backdrop-blur md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="grid size-9 place-items-center rounded-xl bg-primary font-arabic text-lg text-primary-foreground">
            م
          </span>
          <span className="font-semibold">Muslim Daily</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-border pt-3">
          {!guest && (
            <Link
              href="/profil"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <UserRound className="size-4" />
              Profil
            </Link>
          )}
          {guest ? (
            <Link
              href="/masuk"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <LogOut className="size-4 rotate-180" />
              Masuk
            </Link>
          ) : (
            <form action={signOut}>
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4" />
                Keluar
              </button>
            </form>
          )}
          <div className="flex items-center justify-between px-3 pt-2 text-xs text-muted-foreground">
            <span>Tema</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header: mobile */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:hidden">
          <span className="font-semibold">Muslim Daily</span>
          <div className="flex items-center gap-1">
            {guest ? (
              <Link href="/masuk" className="rounded-xl px-3 py-1.5 text-sm font-medium text-primary hover:bg-muted">
                Masuk
              </Link>
            ) : (
              <>
                <Link href="/profil" aria-label="Profil" className="grid size-9 place-items-center rounded-xl hover:bg-muted">
                  <UserRound className="size-4" />
                </Link>
                <form action={signOut}>
                  <button type="submit" aria-label="Keluar" className="grid size-9 place-items-center rounded-xl hover:bg-muted">
                    <LogOut className="size-4" />
                  </button>
                </form>
              </>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">
          {children}
        </main>

        {/* Bottom nav: mobile */}
        <nav
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-7 rounded-t-3xl border-t border-border bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
          aria-label="Navigasi bawah"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "mx-0.5 my-2 flex min-w-0 flex-col items-center gap-1 rounded-2xl py-1.5 text-[10px] transition-colors",
                  active ? "bg-primary/15 font-semibold text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className="size-5" />
                <span className="w-full truncate text-center">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

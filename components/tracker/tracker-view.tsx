"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/page-states";
import { JenisRow } from "@/components/tracker/jenis-row";
import { useNow } from "@/hooks/use-now";
import { loadIbadah } from "@/app/actions/tracker";
import { dateKey, parseDateKey } from "@/lib/prayer";
import {
  JENIS,
  aktivitasHarian,
  konsistensi,
  lastDays,
  setRow,
  totalsByJenis,
  valueOf,
  type LogRow,
} from "@/lib/tracker";
import { ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const LOAD_DAYS = 30;

type LoadState = { status: "idle" | "loading" | "ready" | "error"; rows: LogRow[]; error?: string };

function shortDay(key: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(parseDateKey(key));
}

function level(n: number) {
  if (n <= 0) return "bg-muted";
  if (n <= 2) return "bg-primary/30";
  if (n <= 4) return "bg-primary/60";
  if (n <= 6) return "bg-primary/85";
  return "bg-primary";
}

export function TrackerView() {
  const now = useNow(60_000);
  const today = now ? dateKey(now) : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<LoadState>({ status: "idle", rows: [] });

  useEffect(() => {
    if (!today) return;
    const keys = lastDays(today, LOAD_DAYS);
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => ({ ...s, status: "loading" }));
    loadIbadah({ from: keys[0], to: today }).then((res) => {
      if (!active) return;
      if (!res.ok) setState({ status: "error", rows: [], error: res.error });
      else setState({ status: "ready", rows: res.rows });
    });
    return () => {
      active = false;
    };
  }, [today, attempt]);

  const keys30 = useMemo(() => (today ? lastDays(today, LOAD_DAYS) : []), [today]);
  const keys7 = useMemo(() => keys30.slice(-7), [keys30]);
  const keys14 = useMemo(() => keys30.slice(-14), [keys30]);

  if (!today || state.status === "idle" || (state.status === "loading" && state.rows.length === 0)) {
    return <LoadingCard title="Memuat catatan ibadah…" />;
  }
  if (state.status === "error") {
    return <ErrorCard message={state.error ?? "Catatan gagal dimuat."} onRetry={() => setAttempt((a) => a + 1)} />;
  }

  const rows = state.rows;
  const totals7 = totalsByJenis(rows, keys7);
  const totals30 = totalsByJenis(rows, keys30);
  const konsis7 = konsistensi(rows, keys7);
  const konsis30 = konsistensi(rows, keys30);
  const adaData = rows.some((r) => r.jumlah > 0);

  const chartData = aktivitasHarian(rows, keys14).map((d) => ({ label: shortDay(d.tanggal), jenis: d.jenisAktif }));
  const kalender = aktivitasHarian(rows, keys30);

  function onChange(jenis: (typeof JENIS)[number]["id"], next: number) {
    setState((s) => ({ ...s, rows: setRow(s.rows, jenis, today!, next) }));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Tracker Ibadah</h1>
        <p className="text-sm text-muted-foreground">Catat ibadah hari ini. Perubahan disimpan otomatis ke akun Anda.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Hari ini</CardTitle>
          <CardDescription>{new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(parseDateKey(today))}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {JENIS.map((j) => (
            <JenisRow
              key={`${today}:${j.id}`}
              jenis={j.id}
              tanggal={today}
              value={valueOf(rows, j.id, today)}
              onChange={(next) => onChange(j.id, next)}
            />
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Konsistensi 7 hari</CardTitle>
            <CardDescription>Hari yang ada catatan ibadah</CardDescription>
          </CardHeader>
          <CardContent className="font-mono text-3xl font-semibold tabular-nums">{adaData ? `${konsis7}%` : "—"}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Konsistensi 30 hari</CardTitle>
            <CardDescription>Hari yang ada catatan ibadah</CardDescription>
          </CardHeader>
          <CardContent className="font-mono text-3xl font-semibold tabular-nums">{adaData ? `${konsis30}%` : "—"}</CardContent>
        </Card>
      </div>

      {!adaData ? (
        <Card>
          <CardContent>
            <EmptyState icon={ClipboardList} title="Belum ada catatan" description="Mulai dengan mencatat ibadah hari ini di atas. Statistik akan muncul di sini." />
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Jenis ibadah yang tercatat, 14 hari terakhir</CardTitle>
              <CardDescription>Dari 7 jenis ibadah, berapa yang tercatat tiap hari</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} interval={1} />
                    <YAxis allowDecimals={false} domain={[0, 7]} tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} />
                    <Tooltip />
                    <Bar dataKey="jenis" name="Jenis tercatat" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kalender aktivitas, 30 hari</CardTitle>
              <CardDescription>Semakin gelap, semakin banyak jenis ibadah yang tercatat</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
                {kalender.map((d) => (
                  <div
                    key={d.tanggal}
                    title={`${shortDay(d.tanggal)}: ${d.jenisAktif} jenis`}
                    className={cn("flex aspect-square items-center justify-center rounded-md text-[10px]", level(d.jenisAktif), d.jenisAktif >= 4 && "text-primary-foreground")}
                  >
                    {parseDateKey(d.tanggal).getDate()}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rekap</CardTitle>
              <CardDescription>Total per jenis, 7 hari dan 30 hari terakhir</CardDescription>
            </CardHeader>
            <CardContent>
              <table className="w-full table-fixed text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="w-[40%] py-2 font-medium">Jenis</th>
                    <th className="py-2 text-right font-medium">7 hari</th>
                    <th className="py-2 text-right font-medium">30 hari</th>
                    <th className="py-2 text-right font-medium">Hari aktif</th>
                  </tr>
                </thead>
                <tbody>
                  {JENIS.map((j) => (
                    <tr key={j.id} className="border-b border-border/60">
                      <td className="truncate py-2">{j.label}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{totals7[j.id].total}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{totals30[j.id].total}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{totals30[j.id].hariAktif}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

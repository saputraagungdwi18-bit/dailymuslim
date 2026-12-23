"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorCard, LoadingCard } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { loadIbadah } from "@/app/actions/tracker";
import { dateKey } from "@/lib/prayer";
import { JENIS, aktivitasHarian } from "@/lib/tracker";

type State = { status: "loading" | "ready" | "error"; tercatat: number; error?: string };

// Progres ibadah hari ini dari catatan Tracker: berapa dari 7 jenis ibadah yang sudah dicatat hari ini.
export function DailyProgress() {
  const now = useNow(60_000);
  const today = now ? dateKey(now) : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: "loading", tercatat: 0 });

  useEffect(() => {
    if (!today) return;
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => ({ ...s, status: "loading" }));
    loadIbadah({ from: today, to: today }).then((res) => {
      if (!active) return;
      if (!res.ok) {
        setState({ status: "error", tercatat: 0, error: res.error });
        return;
      }
      const tercatat = aktivitasHarian(res.rows, [today])[0].jenisAktif;
      setState({ status: "ready", tercatat });
    });
    return () => {
      active = false;
    };
  }, [today, attempt]);

  if (state.status === "error") {
    return <ErrorCard message={state.error ?? "Progres gagal dimuat."} onRetry={() => setAttempt((a) => a + 1)} />;
  }

  const total = JENIS.length;
  const persen = Math.round((state.tercatat / total) * 100);
  const data = [{ name: "progres", value: persen, fill: "var(--color-primary)" }];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progres ibadah hari ini</CardTitle>
        <CardDescription>Jenis ibadah yang sudah dicatat hari ini, dari {total} jenis</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {state.status === "loading" ? (
          <LoadingCard title="Memuat progres…" />
        ) : (
          <>
            <div className="relative h-40 w-40">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart data={data} startAngle={90} endAngle={-270} innerRadius="75%" outerRadius="100%" barSize={12}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "var(--muted)" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <span className="absolute inset-0 grid place-items-center font-mono text-xl font-semibold tabular-nums">
                {state.tercatat}/{total}
              </span>
            </div>
            {state.tercatat === 0 ? (
              <div className="space-y-3 text-center">
                <p className="text-sm text-muted-foreground">Belum ada catatan hari ini.</p>
                <Link href="/tracker">
                  <Button variant="outline">Catat di Tracker</Button>
                </Link>
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                {state.tercatat} dari {total} jenis ibadah sudah dicatat.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

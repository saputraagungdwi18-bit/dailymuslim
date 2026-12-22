"use client";

import { RadialBar, RadialBarChart, ResponsiveContainer, PolarAngleAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/page-states";
import { ClipboardList } from "lucide-react";

// Progres ibadah belum punya data sampai tracker dibangun (Fase 5).
// Ring ditampilkan kosong, bukan angka palsu.
export function DailyProgress() {
  const data = [{ name: "progres", value: 0, fill: "var(--color-primary)" }];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progres ibadah hari ini</CardTitle>
        <CardDescription>Salat, Al-Qur&apos;an, dan zikir yang tercatat hari ini</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="relative h-40 w-40">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              data={data}
              startAngle={90}
              endAngle={-270}
              innerRadius="75%"
              outerRadius="100%"
              barSize={12}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "var(--muted)" }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <span className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
            —
          </span>
        </div>
        <EmptyState
          icon={ClipboardList}
          title="Belum ada data"
          description="Tracker ibadah akan aktif di Fase 5."
        />
      </CardContent>
    </Card>
  );
}

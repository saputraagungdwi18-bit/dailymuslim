import { BookOpen } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/page-states";
import { DhikrSummary } from "@/components/dhikr/dhikr-summary";

export function ReadingSummary() {
  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Target membaca Al-Qur&apos;an</CardTitle>
          <CardDescription>Ayat terakhir yang dibaca</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={BookOpen}
            title="Belum ada progres"
            description="Target dan progres membaca tersedia setelah modul Al-Qur&apos;an (Fase 6)."
          />
        </CardContent>
      </Card>
      <DhikrSummary />
    </div>
  );
}

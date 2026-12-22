import { Quote } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/page-states";

// Kutipan ayat atau hadis hanya ditampilkan dari sumber yang jelas dan disertai rujukan.
// Belum ada kutipan yang diverifikasi, jadi ditampilkan empty state.
export function QuoteCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Kutipan pilihan</CardTitle>
        <CardDescription>Ayat atau hadis dengan sumber yang dicantumkan</CardDescription>
      </CardHeader>
      <CardContent>
        <EmptyState
          icon={Quote}
          title="Belum ada kutipan"
          description="Kutipan akan diambil dari sumber API dan selalu disertai rujukan."
        />
      </CardContent>
    </Card>
  );
}

import { SurahList } from "@/components/quran/surah-list";

export default function QuranPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Al-Qur&apos;an</h1>
        <p className="text-sm text-muted-foreground">114 surah. Teks dan terjemahan Kemenag RI, audio murattal Mishary Alafasy.</p>
      </header>
      <SurahList />
    </div>
  );
}

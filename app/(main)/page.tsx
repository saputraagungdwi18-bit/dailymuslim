import { Greeting } from "@/components/dashboard/greeting";
import { QuranCard } from "@/components/dashboard/quran-card";
import { PrayerSection } from "@/components/dashboard/prayer-section";
import { QuickLinks } from "@/components/dashboard/quick-links";
import { DailyProgress } from "@/components/dashboard/daily-progress";
import { DhikrSummary } from "@/components/dhikr/dhikr-summary";
import { QuoteCard } from "@/components/dashboard/quote-card";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardPage() {
  const { profile } = await getCurrentUser();
  const name = profile?.nama?.trim() || undefined;

  return (
    <div className="space-y-6">
      <Greeting name={name} />
      <QuranCard />
      <PrayerSection />
      <QuickLinks />
      <div className="grid gap-4 md:grid-cols-2">
        <DailyProgress />
        <DhikrSummary />
      </div>
      <QuoteCard />
    </div>
  );
}

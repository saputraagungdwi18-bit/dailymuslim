import { Suspense } from "react";
import { getSupabaseEnv, SETUP_MESSAGE } from "@/lib/supabase/env";
import { LoginForm } from "@/components/auth/login-form";
import { FormMessage } from "@/components/auth/form-message";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { LandingSchedule } from "@/components/prayer/landing-schedule";

type SearchParams = Promise<{ next?: string; error?: string }>;

async function MasukContent({ searchParams }: { searchParams: SearchParams }) {
  const { next, error } = await searchParams;
  const configured = getSupabaseEnv() !== null;
  return configured ? (
    <LoginForm next={next} confirmError={error === "konfirmasi"} />
  ) : (
    <FormMessage error={SETUP_MESSAGE} />
  );
}

export default function MasukPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Masuk</h2>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Memuat…</p>}>
          <MasukContent searchParams={searchParams} />
        </Suspense>
        <InstallPrompt />
      </div>
      <LandingSchedule />
    </div>
  );
}

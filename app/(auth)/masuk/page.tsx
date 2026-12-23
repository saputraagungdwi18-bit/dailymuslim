import { Suspense } from "react";
import { getSupabaseEnv, SETUP_MESSAGE } from "@/lib/supabase/env";
import { LoginForm } from "@/components/auth/login-form";
import { FormMessage } from "@/components/auth/form-message";
import { InstallPrompt } from "@/components/pwa/install-prompt";

type SearchParams = Promise<{ next?: string; error?: string; reset?: string }>;

async function MasukContent({ searchParams }: { searchParams: SearchParams }) {
  const { next, error, reset } = await searchParams;
  const configured = getSupabaseEnv() !== null;
  return (
    <>
      {reset === "ok" && <FormMessage message="Kata sandi berhasil diganti. Silakan masuk dengan kata sandi baru." />}
      {configured ? (
        <LoginForm next={next} confirmError={error === "konfirmasi"} />
      ) : (
        <FormMessage error={SETUP_MESSAGE} />
      )}
    </>
  );
}

export default function MasukPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Masuk</h2>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Memuat…</p>}>
        <MasukContent searchParams={searchParams} />
      </Suspense>
      <InstallPrompt />
    </div>
  );
}

"use client";

import { ErrorCard } from "@/components/page-states";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-10">
      <ErrorCard
        message={error.message || "Halaman gagal dimuat. Silakan coba lagi."}
        onRetry={reset}
      />
    </div>
  );
}

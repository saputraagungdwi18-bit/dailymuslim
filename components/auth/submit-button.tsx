"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending} aria-busy={pending}>
      {pending && <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />}
      {pending ? pendingLabel : label}
    </Button>
  );
}

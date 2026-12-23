"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth";
import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/auth/submit-button";

export function ForgotForm() {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} message={state?.message} />
      <Field id="email" label="Email akun" type="email" autoComplete="email" defaultValue={state?.fields?.email} />
      <SubmitButton label="Kirim tautan reset" pendingLabel="Mengirim…" />
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/masuk" className="font-medium text-primary underline-offset-4 hover:underline">
          Kembali ke halaman masuk
        </Link>
      </p>
    </form>
  );
}

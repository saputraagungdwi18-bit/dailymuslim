"use client";

import { useActionState } from "react";
import { setNewPassword } from "@/app/actions/auth";
import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/auth/submit-button";

export function ResetForm() {
  const [state, action] = useActionState(setNewPassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} />
      <Field id="password" label="Kata sandi baru" type="password" autoComplete="new-password" hint="Minimal 8 karakter." />
      <Field id="confirm" label="Ulangi kata sandi baru" type="password" autoComplete="new-password" />
      <SubmitButton label="Simpan kata sandi baru" pendingLabel="Menyimpan…" />
    </form>
  );
}

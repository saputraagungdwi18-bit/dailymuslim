"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/auth/submit-button";

export function RegisterForm() {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} message={state?.message} />
      <Field id="nama" label="Nama" autoComplete="name" defaultValue={state?.fields?.nama} />
      <Field id="email" label="Email" type="email" autoComplete="email" defaultValue={state?.fields?.email} />
      <Field id="password" label="Kata sandi" type="password" autoComplete="new-password" hint="Minimal 8 karakter." />
      <Field id="confirm" label="Ulangi kata sandi" type="password" autoComplete="new-password" />
      <SubmitButton label="Daftar" pendingLabel="Mendaftarkan…" />
      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-medium text-primary underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}

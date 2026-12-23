"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/auth/submit-button";

export function LoginForm({ next, confirmError }: { next?: string; confirmError?: boolean }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? "/"} />
      {confirmError && !state?.error && (
        <FormMessage error="Konfirmasi email gagal atau tautannya sudah kedaluwarsa. Silakan masuk atau daftar ulang." />
      )}
      <FormMessage error={state?.error} />
      <Field id="email" label="Email" type="email" autoComplete="email" defaultValue={state?.fields?.email} />
      <Field id="password" label="Kata sandi" type="password" autoComplete="current-password" />
      <SubmitButton label="Masuk" pendingLabel="Memproses…" />
      <p className="text-center text-sm">
        <Link href="/lupa-sandi" className="text-muted-foreground underline-offset-4 hover:underline">
          Lupa kata sandi?
        </Link>
      </p>
      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-medium text-primary underline-offset-4 hover:underline">
          Daftar
        </Link>
      </p>
    </form>
  );
}

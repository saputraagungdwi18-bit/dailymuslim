"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/auth";
import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { SubmitButton } from "@/components/auth/submit-button";

export function ProfileForm({ defaultNama }: { defaultNama: string }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} message={state?.message} />
      <Field id="nama" label="Nama" autoComplete="name" defaultValue={state?.fields?.nama ?? defaultNama} />
      <SubmitButton label="Simpan" pendingLabel="Menyimpan…" />
    </form>
  );
}

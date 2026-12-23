import { ForgotForm } from "@/components/auth/forgot-form";
import { getSupabaseEnv, SETUP_MESSAGE } from "@/lib/supabase/env";
import { FormMessage } from "@/components/auth/form-message";

export default function LupaSandiPage() {
  const configured = getSupabaseEnv() !== null;
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Lupa kata sandi</h2>
      <p className="text-sm text-muted-foreground">Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.</p>
      {configured ? <ForgotForm /> : <FormMessage error={SETUP_MESSAGE} />}
    </div>
  );
}

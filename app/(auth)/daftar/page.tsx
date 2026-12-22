import { getSupabaseEnv, SETUP_MESSAGE } from "@/lib/supabase/env";
import { RegisterForm } from "@/components/auth/register-form";
import { FormMessage } from "@/components/auth/form-message";

export default function DaftarPage() {
  const configured = getSupabaseEnv() !== null;
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Daftar akun</h2>
      {configured ? <RegisterForm /> : <FormMessage error={SETUP_MESSAGE} />}
    </div>
  );
}

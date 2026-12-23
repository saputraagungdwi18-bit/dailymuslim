import { ResetForm } from "@/components/auth/reset-form";

export default function ResetPasswordPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Buat kata sandi baru</h2>
      <p className="text-sm text-muted-foreground">Pilih kata sandi baru untuk akun Anda.</p>
      <ResetForm />
    </div>
  );
}

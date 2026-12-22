import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/auth/profile-form";
import { FormMessage } from "@/components/auth/form-message";
import { SETUP_MESSAGE } from "@/lib/supabase/env";

export default async function ProfilPage() {
  const { configured, user, profile } = await getCurrentUser();
  if (configured && !user) redirect("/masuk");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Profil</h1>
        <p className="text-sm text-muted-foreground">Kelola data akun Anda.</p>
      </header>
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Data akun</CardTitle>
          <CardDescription>Email tidak bisa diubah dari halaman ini.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured ? (
            <FormMessage error={SETUP_MESSAGE} />
          ) : (
            <>
              <div className="space-y-1">
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <ProfileForm defaultNama={profile?.nama ?? ""} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

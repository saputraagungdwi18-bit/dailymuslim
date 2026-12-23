"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Kartu ajakan pasang untuk halaman masuk. Hanya tampil jika bisa dipasang atau di iPhone,
// dan tidak tampil jika aplikasi sudah terpasang.
export function InstallPrompt() {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [terpasang, setTerpasang] = useState(true); // dianggap terpasang sampai dicek, agar tidak berkedip

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTerpasang(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
    };
    const onInstalled = () => {
      setTerpasang(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (terpasang) return null;

  if (prompt) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">Pasang Muslim Daily</p>
            <p className="text-xs text-muted-foreground">Buka langsung dari layar utama, seperti aplikasi biasa.</p>
          </div>
          <Button
            onClick={async () => {
              await prompt.prompt();
              await prompt.userChoice;
              setPrompt(null);
            }}
          >
            <Download className="size-4" /> Pasang
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (ios) {
    return (
      <Card>
        <CardContent className="flex items-start gap-3 p-4">
          <Smartphone className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">Pasang Muslim Daily</p>
            <p className="text-xs text-muted-foreground">
              Ketuk ikon <strong>Bagikan</strong> di Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}

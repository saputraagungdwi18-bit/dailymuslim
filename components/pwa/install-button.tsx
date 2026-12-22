"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Tombol pasang aplikasi. Chrome/Edge/Android memakai prompt bawaan; iOS memakai instruksi manual.
export function InstallButton() {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [terpasang, setTerpasang] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTerpasang(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
    };
    const onInstalled = () => setTerpasang(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (terpasang) {
    return <p className="text-sm text-muted-foreground">Aplikasi sudah terpasang di perangkat ini.</p>;
  }

  if (prompt) {
    return (
      <Button
        onClick={async () => {
          await prompt.prompt();
          await prompt.userChoice;
          setPrompt(null);
        }}
      >
        <Download className="size-4" /> Pasang aplikasi
      </Button>
    );
  }

  if (ios) {
    return (
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Smartphone className="mt-0.5 size-4 shrink-0" />
        Di iPhone atau iPad: buka menu Bagikan di Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
      </p>
    );
  }

  return (
    <p className="text-sm text-muted-foreground">
      Tombol pasang muncul otomatis di Chrome atau Edge. Bisa juga lewat menu browser, <strong>Pasang aplikasi</strong>.
    </p>
  );
}

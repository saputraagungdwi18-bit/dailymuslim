"use client";

import { useEffect } from "react";

// Mencegat zoom yang tidak tertangkap meta viewport:
// - iPhone/iPad (Safari): event gesturestart/gesturechange (non-standar, tetapi didukung Safari)
// - Cubit dua jari di browser lain: touchmove dengan lebih dari satu sentuhan
// - Ctrl/Cmd + scroll dan Ctrl/Cmd + (+, -, 0) di desktop
// Catatan: menu zoom bawaan browser tidak bisa dicegah situs mana pun.
export function ZoomLock() {
  useEffect(() => {
    const cegah = (e: Event) => e.preventDefault();
    const cubit = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    const roda = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    };
    const tombol = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "0"].includes(e.key)) e.preventDefault();
    };

    const opsi = { passive: false } as AddEventListenerOptions;
    document.addEventListener("gesturestart", cegah, opsi);
    document.addEventListener("gesturechange", cegah, opsi);
    document.addEventListener("gestureend", cegah, opsi);
    document.addEventListener("touchmove", cubit as EventListener, opsi);
    document.addEventListener("wheel", roda as EventListener, opsi);
    document.addEventListener("keydown", tombol as EventListener);

    return () => {
      document.removeEventListener("gesturestart", cegah);
      document.removeEventListener("gesturechange", cegah);
      document.removeEventListener("gestureend", cegah);
      document.removeEventListener("touchmove", cubit as EventListener);
      document.removeEventListener("wheel", roda as EventListener);
      document.removeEventListener("keydown", tombol as EventListener);
    };
  }, []);
  return null;
}

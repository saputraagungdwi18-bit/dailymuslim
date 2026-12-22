import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import { PwaRegister } from "@/components/pwa/pwa-register";
import { ZoomLock } from "@/components/zoom/zoom-lock";
import "./globals.css";

// Font di-host sendiri (sumber: paket @fontsource) agar build tidak bergantung pada Google Fonts.
const jakarta = localFont({
  variable: "--font-jakarta",
  display: "swap",
  src: [
    { path: "./fonts/jakarta-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/jakarta-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/jakarta-700.woff2", weight: "700", style: "normal" },
  ],
});

const amiri = localFont({
  variable: "--font-amiri",
  display: "swap",
  src: [
    { path: "./fonts/amiri-arabic-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/amiri-arabic-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/amiri-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/amiri-latin-700.woff2", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "Muslim Daily",
  description: "Asisten ibadah harian untuk umat Islam",
  appleWebApp: { capable: true, title: "Muslim Daily", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#047857",
  width: "device-width",
  initialScale: 1,
  // Mematikan zoom cubit. Catatan: pengguna dengan gangguan penglihatan tidak bisa memperbesar teks.
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${jakarta.variable} ${amiri.variable} h-full antialiased`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        <ThemeProvider>
          <PwaRegister />
          <ZoomLock />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

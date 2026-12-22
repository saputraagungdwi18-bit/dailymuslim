import type { MetadataRoute } from "next";

// Manifest PWA. Next.js menyajikannya di /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Muslim Daily",
    short_name: "Muslim Daily",
    description: "Asisten ibadah harian: jadwal salat, zikir, doa, dan Al-Qur'an",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6faf8",
    theme_color: "#047857",
    lang: "id",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

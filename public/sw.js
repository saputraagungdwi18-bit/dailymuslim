// Service worker Muslim Daily.
// Aturan utama: data pengguna (Supabase) TIDAK PERNAH di-cache. Halaman yang butuh login juga tidak di-cache,
// agar sesi pengguna sebelumnya tidak tampil di perangkat yang sama.
const VERSI = "md-v1";
const CACHE_STATIS = `${VERSI}-statis`;
const CACHE_API = `${VERSI}-api`;
const PRECACHE = ["/offline", "/icons/icon-192.png", "/icons/icon-512.png"];

// Data publik yang aman di-cache: jadwal salat dan teks Quran tidak terkait akun.
const HOST_API_PUBLIK = ["api.aladhan.com", "api.alquran.cloud"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_STATIS).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSI)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Lintas-origin: API publik pakai stale-while-revalidate, selain itu (termasuk Supabase) tidak di-cache.
  if (url.origin !== self.location.origin) {
    if (HOST_API_PUBLIK.includes(url.hostname)) {
      event.respondWith(staleWhileRevalidate(req, CACHE_API));
    }
    return;
  }

  // Aset statis Next.js dan ikon: cache-first (namanya berubah setiap build, jadi aman).
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/fonts/")) {
    event.respondWith(cacheFirst(req, CACHE_STATIS));
    return;
  }

  // Navigasi halaman: selalu dari jaringan. Jika offline, tampilkan halaman /offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("/offline").then((r) => r || new Response("Offline", { status: 503 })))
    );
  }
});

async function cacheFirst(req, nama) {
  const cache = await caches.open(nama);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, nama) {
  const cache = await caches.open(nama);
  const hit = await cache.match(req);
  const jaringan = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || jaringan;
}

"use client";

// Halaman yang ditampilkan service worker saat tidak ada koneksi.
export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-10">
      <div className="max-w-sm space-y-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary font-arabic text-2xl text-primary-foreground">م</span>
        <h1 className="text-xl font-semibold">Tidak ada koneksi</h1>
        <p className="text-sm text-muted-foreground">
          Aplikasi tidak bisa memuat halaman ini saat offline. Jadwal salat dan zikir butuh internet untuk memuat dan menyimpan data.
          Coba lagi saat koneksi kembali.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}

// Fungsi murni zikir. Tidak bergantung pada React atau database sehingga bisa diuji.
import { DZIKIR, KATEGORI_LIST, type Kategori } from "@/lib/data/dhikr";

export interface ProgressItem {
  jumlah: number;
  target: number;
}

export function isKategori(value: string): value is Kategori {
  return (KATEGORI_LIST as string[]).includes(value);
}

export function dzikirByKategori(kategori: Kategori) {
  return DZIKIR.filter((d) => d.kategori.includes(kategori));
}

// Satu kategori dianggap selesai jika setiap zikir di dalamnya sudah mencapai target hari ini.
// Jika ada zikir dalam kategori yang belum punya data sama sekali, kategori belum selesai.
export function kategoriSelesai(kategori: Kategori, progress: Record<string, ProgressItem | undefined>): boolean {
  const items = dzikirByKategori(kategori);
  if (items.length === 0) return false;
  return items.every((d) => {
    const p = progress[d.id];
    return p !== undefined && p.jumlah >= p.target;
  });
}

// Ringkasan untuk dashboard: kategori yang sudah selesai, dan apakah ada data sama sekali.
export function ringkasanZikir(progress: Record<string, ProgressItem | undefined>) {
  const adaData = Object.values(progress).some((p) => p !== undefined && p.jumlah > 0);
  const selesai = (["pagi", "petang", "setelah_salat"] as Kategori[]).filter((k) => kategoriSelesai(k, progress));
  return { adaData, selesai };
}

export function persen(jumlah: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((jumlah / target) * 100));
}

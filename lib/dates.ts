// Tanggal Masehi dan Hijriah memakai Intl bawaan browser (tanpa library tambahan).
export function formatMasehi(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

// Nama bulan Hijriah dalam ejaan Indonesia. Intl id-ID tidak memakai nama ini untuk kalender Hijriah
// (ia menampilkan nama bulan Masehi, misalnya "Juli" untuk Rajab), jadi namanya dipetakan sendiri.
const BULAN_HIJRI = [
  "Muharram",
  "Safar",
  "Rabiulawal",
  "Rabiulakhir",
  "Jumadilawal",
  "Jumadilakhir",
  "Rajab",
  "Syakban",
  "Ramadan",
  "Syawal",
  "Zulkaidah",
  "Zulhijah",
];

export function formatHijri(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const hari = get("day");
  const bulan = get("month");
  const tahun = get("year");
  return `${hari} ${BULAN_HIJRI[bulan - 1]} ${tahun} H`;
}

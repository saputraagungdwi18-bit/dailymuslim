// Tanggal Masehi dan Hijriah memakai Intl bawaan browser (tanpa library tambahan).
export function formatMasehi(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatHijri(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    calendar: "islamic-umalqura",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

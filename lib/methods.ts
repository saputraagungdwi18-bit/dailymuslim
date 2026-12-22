// Metode hitung yang ditawarkan. apiId sesuai daftar resmi endpoint /v1/methods Aladhan.
// Key disimpan di profiles.metode_hitung dan harus sama dengan constraint di migrasi 0002.
export interface CalcMethod {
  key: string;
  label: string;
  apiId: number;
  note: string;
}

export const METHODS: CalcMethod[] = [
  { key: "kemenag", label: "Kemenag RI (Indonesia)", apiId: 20, note: "Subuh 20°, Isya 18°" },
  { key: "mwl", label: "Muslim World League", apiId: 3, note: "Subuh 18°, Isya 17°" },
  { key: "isna", label: "ISNA (Amerika Utara)", apiId: 2, note: "Subuh 15°, Isya 15°" },
  { key: "umm_al_qura", label: "Umm al-Qura (Makkah)", apiId: 4, note: "Subuh 18.5°, Isya 90 menit setelah Magrib" },
  { key: "jakim", label: "JAKIM (Malaysia)", apiId: 17, note: "Subuh 20°, Isya 18°" },
  { key: "singapura", label: "MUIS (Singapura)", apiId: 11, note: "Subuh 20°, Isya 18°" },
  { key: "karachi", label: "Univ. Islamic Sciences Karachi", apiId: 1, note: "Subuh 18°, Isya 18°" },
  { key: "mesir", label: "Egyptian General Authority", apiId: 5, note: "Subuh 19.5°, Isya 17.5°" },
];

export const DEFAULT_METHOD = "kemenag";

export function getMethod(key: string): CalcMethod | undefined {
  return METHODS.find((m) => m.key === key);
}

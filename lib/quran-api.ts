// Klien Al-Quran Cloud (api.alquran.cloud/v1). Tanpa API key.
// Teks dan audio diambil saat runtime. Tidak ada teks Quran yang ditulis manual di aplikasi.
export const QURAN_API = "https://api.alquran.cloud/v1";
export const EDISI_TEKS = "quran-uthmani";
export const EDISI_TERJEMAHAN = "id.indonesian";
export const EDISI_AUDIO = "ar.alafasy";

export interface SurahInfo {
  number: number;
  name: string; // Arab
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayat {
  numberInSurah: number;
  arab: string;
  terjemahan: string;
  audio: string | null;
}

export interface SurahLengkap {
  info: Pick<SurahInfo, "number" | "name" | "englishName" | "englishNameTranslation" | "numberOfAyahs">;
  ayat: Ayat[];
}

// Menggabungkan beberapa edisi dari /surah/{n}/editions/... menjadi satu daftar ayat.
// Format respons: data = [{ edition: { identifier }, ayahs: [{ numberInSurah, text, audio }] }]
export function gabungEdisi(data: unknown[]): Ayat[] {
  const map = new Map<number, Ayat>();
  const ensure = (n: number) => {
    let a = map.get(n);
    if (!a) {
      a = { numberInSurah: n, arab: "", terjemahan: "", audio: null };
      map.set(n, a);
    }
    return a;
  };

  for (const entry of data as {
    edition: { identifier: string };
    ayahs: { numberInSurah: number; text: string; audio?: string }[];
  }[]) {
    const id = entry.edition.identifier;
    for (const ay of entry.ayahs) {
      const a = ensure(ay.numberInSurah);
      if (id === EDISI_TEKS) a.arab = ay.text;
      else if (id === EDISI_AUDIO) a.audio = ay.audio ?? null;
      else if (id === EDISI_TERJEMAHAN) a.terjemahan = ay.text;
    }
  }
  return [...map.values()].sort((x, y) => x.numberInSurah - y.numberInSurah);
}

async function getJson(url: string) {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new Error("Tidak bisa terhubung ke layanan Al-Qur'an. Periksa koneksi internet Anda.");
  }
  if (!res.ok) throw new Error(`Layanan Al-Qur'an mengembalikan error (HTTP ${res.status}).`);
  const json = await res.json();
  if (json.code !== 200 || json.data === undefined) throw new Error("Respons Al-Qur'an tidak valid.");
  return json.data;
}

export async function fetchDaftarSurah(): Promise<SurahInfo[]> {
  return (await getJson(`${QURAN_API}/surah`)) as SurahInfo[];
}

export async function fetchSurahLengkap(nomor: number, info?: SurahInfo): Promise<SurahLengkap> {
  const data = (await getJson(
    `${QURAN_API}/surah/${nomor}/editions/${[EDISI_TEKS, EDISI_AUDIO, EDISI_TERJEMAHAN].join(",")}`
  )) as unknown[];
  const ayat = gabungEdisi(data);
  if (ayat.length === 0) throw new Error("Ayat untuk surah ini tidak ditemukan.");
  return {
    info: info ?? {
      number: nomor,
      name: "",
      englishName: "",
      englishNameTranslation: "",
      numberOfAyahs: ayat.length,
    },
    ayat,
  };
}

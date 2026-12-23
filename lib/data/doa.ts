// Doa harian (Fase 7). Sumber: Hisnul Muslim (Sa'id bin Ali Al-Qahthani) sebagaimana disajikan di surahquran.com,
// bab 1 "Ketika bangun tidur" dan bab 28 "Sebelum tidur".
//
// CAKUPAN SAAT INI: hanya dua kategori yang sumbernya sudah diperiksa. Kategori lain belum punya sumber,
// dan tidak diisi dengan teks dari ingatan.
//
// PERLU VERIFIKASI: terjemahan Indonesia belum tersedia dari sumber yang diperiksa (kolom terjemahan_id kosong).
// Arti yang ditampilkan adalah terjemahan bahasa Inggris dari sumber. Semua teks wajib diverifikasi
// ustadz atau kitab cetak sebelum rilis.

export type KategoriDoa =
  | "bangun_tidur"
  | "sebelum_tidur"
  | "masuk_keluar_rumah"
  | "sebelum_sesudah_makan"
  | "bepergian"
  | "orang_tua"
  | "rezeki"
  | "perlindungan";

export const KATEGORI_DOA: { id: KategoriDoa; label: string; tersedia: boolean }[] = [
  { id: "bangun_tidur", label: "Bangun tidur", tersedia: true },
  { id: "sebelum_tidur", label: "Sebelum tidur", tersedia: true },
  { id: "masuk_keluar_rumah", label: "Masuk dan keluar rumah", tersedia: false },
  { id: "sebelum_sesudah_makan", label: "Sebelum dan sesudah makan", tersedia: false },
  { id: "bepergian", label: "Bepergian", tersedia: false },
  { id: "orang_tua", label: "Untuk orang tua", tersedia: true },
  { id: "rezeki", label: "Memohon rezeki", tersedia: true },
  { id: "perlindungan", label: "Memohon perlindungan", tersedia: true },
];

export interface Doa {
  id: string; // dipakai sebagai doa_key di favorite_prayers
  kategori: KategoriDoa;
  teks_arab: string;
  transliterasi: string;
  terjemahan_id: string;
  arti_en: string;
  sumber: string;
  catatan_verifikasi?: string;
}

export const DOA: Doa[] = [
  {
    id: "bangun-alhamdu-ahyana",
    kategori: "bangun_tidur",
    teks_arab: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَمَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    transliterasi: "Alhamdu lillahil-lathee ahyana baAAda ma amatana wa-ilayhin-nushoor.",
    terjemahan_id: "",
    arti_en: "All praise is for Allah who gave us life after having taken it from us and unto Him is the resurrection.",
    sumber: "HR. Al-Bukhari (6314) dan Muslim (2711). Hisnul Muslim bab 1.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "bangun-alhamdu-afani",
    kategori: "bangun_tidur",
    teks_arab: "الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ",
    transliterasi: "Alhamdu lillahil-lathee AAafanee fee jasadee waradda AAalayya roohee wa-athina lee bithikrih.",
    terjemahan_id: "",
    arti_en: "All praise is for Allah who restored to me my health and returned my soul and has allowed me to remember Him.",
    sumber: "HR. At-Tirmidzi (3401). Hisnul Muslim bab 1.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "bangun-tahlil-malam",
    kategori: "bangun_tidur",
    teks_arab: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ، رَبِّ اغْفِرْ لِي",
    transliterasi: "",
    terjemahan_id: "",
    arti_en: "",
    sumber: "HR. Al-Bukhari (1154) dan lainnya, dengan lafaz Ibnu Majah. Hisnul Muslim bab 1.",
    catatan_verifikasi: "Transliterasi dan arti belum diambil dari sumber. Lengkapi sebelum rilis.",
  },
  {
    id: "tidur-bismika-rabbi",
    kategori: "sebelum_tidur",
    teks_arab: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ",
    transliterasi: "Bismika rabbee wadaAAtu janbee wabika arfaAAuh, fa-in amsakta nafsee farhamha, wa-in arsaltaha fahfathha bima tahfathu bihi AAibadakas-saliheen.",
    terjemahan_id: "",
    arti_en: "In Your name my Lord, I lie down and in Your name I rise, so if You should take my soul then have mercy upon it, and if You should return my soul then protect it in the manner You do so with Your righteous servants.",
    sumber: "HR. Al-Bukhari (6320) dan Muslim (2714). Hisnul Muslim bab 28.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "tidur-khalaqta-nafsi",
    kategori: "sebelum_tidur",
    teks_arab: "اللَّهُمَّ إِنَّكَ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا، لَكَ مَمَاتُهَا وَمَحْيَاهَا، إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا، وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ",
    transliterasi: "Allahumma innaka khalaqta nafsee wa-anta tawaffaha, laka mamatuha wamahyaha in ahyaytaha fahfathha, wa-in amattaha faghfir laha. Allahumma innee as-alukal-AAafiyah.",
    terjemahan_id: "",
    arti_en: "O Allah, verily You have created my soul and You shall take it's life, to You belongs it's life and death. If You should keep my soul alive then protect it, and if You should take it's life then forgive it. O Allah, I ask You to grant me good health.",
    sumber: "HR. Muslim (2712). Hisnul Muslim bab 28.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "tidur-qini-azabaka",
    kategori: "sebelum_tidur",
    teks_arab: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
    transliterasi: "Allahumma qinee AAathabaka yawma tabAAathu AAibadak.",
    terjemahan_id: "",
    arti_en: "O Allah, protect me from Your punishment on the day Your servants are resurrected.",
    sumber: "HR. Abu Dawud (5045) dan At-Tirmidzi (3398). Hisnul Muslim bab 28. Dibaca tiga kali.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "tidur-bismikal-lahumma",
    kategori: "sebelum_tidur",
    teks_arab: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    transliterasi: "Bismikal-lahumma amootu wa-ahya.",
    terjemahan_id: "",
    arti_en: "In Your name O Allah, I live and die.",
    sumber: "HR. Al-Bukhari (6324) dan Muslim (2711). Hisnul Muslim bab 28.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
  {
    id: "tidur-aslamtu-nafsi",
    kategori: "sebelum_tidur",
    teks_arab: "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَى مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ",
    transliterasi: "Allahumma aslamtu nafsee ilayk, wafawwadtu amree ilayk, wawajjahtu wajhee ilayk, wa-alja/tu thahree ilayk, raghbatan warahbatan ilayk, la maljaa wala manja minka illa ilayk, amantu bikitabikal-lathee anzalt, wabinabiyyikal-lathee arsalt.",
    terjemahan_id: "",
    arti_en: "O Allah, I submit my soul unto You, and I entrust my affair unto You, and I turn my face towards You, and I totally rely on You, in hope and fear of You. Verily there is no refuge nor safe haven from You except with You. I believe in Your Book which You have revealed and in Your Prophet whom You have sent.",
    sumber: "HR. Al-Bukhari (6313) dan Muslim (2710). Hisnul Muslim bab 28.",
    catatan_verifikasi: "Terjemahan Indonesia belum tersedia dari sumber yang diperiksa.",
  },
];

// Doa dari Al-Qur'an. Hanya nomor surah dan ayat yang disimpan di sini.
// Teks Arab dan terjemahan Indonesia (Kemenag) diambil dari api.alquran.cloud saat halaman dibuka.
// PERLU VERIFIKASI: nomor surah dan ayat dicek sekali terhadap mushaf. Jika tidak cocok, tampilannya akan menunjukkan ayat lain.
export interface DoaQuran {
  id: string;
  kategori: KategoriDoa;
  judul: string;
  referensi: { surah: number; ayat: number }[];
  sumber: string;
}

export const DOA_QURAN: DoaQuran[] = [
  {
    id: "quran-orang-tua-rahmat",
    kategori: "orang_tua",
    judul: "Doa untuk kedua orang tua",
    referensi: [{ surah: 17, ayat: 24 }],
    sumber: "QS. Al-Isra: 24",
  },
  {
    id: "quran-orang-tua-ampunan",
    kategori: "orang_tua",
    judul: "Doa memohon ampunan untuk diri dan kedua orang tua",
    referensi: [{ surah: 71, ayat: 28 }],
    sumber: "QS. Nuh: 28",
  },
  {
    id: "quran-orang-tua-ibrahim",
    kategori: "orang_tua",
    judul: "Doa Nabi Ibrahim untuk orang tua dan orang beriman",
    referensi: [{ surah: 14, ayat: 41 }],
    sumber: "QS. Ibrahim: 41",
  },
  {
    id: "quran-rezeki",
    kategori: "rezeki",
    judul: "Doa Nabi Musa memohon kebaikan (rezeki)",
    referensi: [{ surah: 28, ayat: 24 }],
    sumber: "QS. Al-Qasas: 24",
  },
  {
    id: "quran-perlindungan-setan",
    kategori: "perlindungan",
    judul: "Memohon perlindungan dari bisikan setan",
    referensi: [
      { surah: 23, ayat: 97 },
      { surah: 23, ayat: 98 },
    ],
    sumber: "QS. Al-Mu'minun: 97-98",
  },
];

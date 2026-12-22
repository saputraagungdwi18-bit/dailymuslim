// Daftar kota Indonesia untuk pilihan manual.
// Koordinat adalah perkiraan pusat kota. PERLU VERIFIKASI sebelum dipakai untuk jadwal resmi.
export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export const CITIES: City[] = [
  { id: "jakarta", name: "Jakarta", latitude: -6.2088, longitude: 106.8456 },
  { id: "bogor", name: "Bogor", latitude: -6.5971, longitude: 106.806 },
  { id: "depok", name: "Depok", latitude: -6.4025, longitude: 106.7942 },
  { id: "tangerang", name: "Tangerang", latitude: -6.1783, longitude: 106.6319 },
  { id: "bekasi", name: "Bekasi", latitude: -6.2383, longitude: 106.9756 },
  { id: "serang", name: "Serang", latitude: -6.12, longitude: 106.1503 },
  { id: "bandung", name: "Bandung", latitude: -6.9175, longitude: 107.6191 },
  { id: "sukabumi", name: "Sukabumi", latitude: -6.9278, longitude: 106.93 },
  { id: "cirebon", name: "Cirebon", latitude: -6.7063, longitude: 108.5571 },
  { id: "semarang", name: "Semarang", latitude: -6.9667, longitude: 110.4167 },
  { id: "jepara", name: "Jepara", latitude: -6.5889, longitude: 110.6686 },
  { id: "kudus", name: "Kudus", latitude: -6.8048, longitude: 110.8405 },
  { id: "pati", name: "Pati", latitude: -6.7531, longitude: 111.0376 },
  { id: "tegal", name: "Tegal", latitude: -6.8694, longitude: 109.1402 },
  { id: "purwokerto", name: "Purwokerto", latitude: -7.4245, longitude: 109.2346 },
  { id: "magelang", name: "Magelang", latitude: -7.4797, longitude: 110.2177 },
  { id: "solo", name: "Surakarta (Solo)", latitude: -7.5755, longitude: 110.8243 },
  { id: "yogyakarta", name: "Yogyakarta", latitude: -7.7956, longitude: 110.3695 },
  { id: "surabaya", name: "Surabaya", latitude: -7.2575, longitude: 112.7521 },
  { id: "malang", name: "Malang", latitude: -7.9797, longitude: 112.6304 },
  { id: "kediri", name: "Kediri", latitude: -7.8166, longitude: 112.0116 },
  { id: "madiun", name: "Madiun", latitude: -7.6298, longitude: 111.5239 },
  { id: "probolinggo", name: "Probolinggo", latitude: -7.7543, longitude: 113.2159 },
  { id: "jember", name: "Jember", latitude: -8.1845, longitude: 113.6681 },
  { id: "banyuwangi", name: "Banyuwangi", latitude: -8.2191, longitude: 114.3691 },
  { id: "denpasar", name: "Denpasar", latitude: -8.6705, longitude: 115.2126 },
  { id: "mataram", name: "Mataram", latitude: -8.5833, longitude: 116.1167 },
  { id: "kupang", name: "Kupang", latitude: -10.1772, longitude: 123.607 },
  { id: "pontianak", name: "Pontianak", latitude: -0.0263, longitude: 109.3425 },
  { id: "banjarmasin", name: "Banjarmasin", latitude: -3.3186, longitude: 114.5944 },
  { id: "samarinda", name: "Samarinda", latitude: -0.5022, longitude: 117.1536 },
  { id: "balikpapan", name: "Balikpapan", latitude: -1.2379, longitude: 116.8529 },
  { id: "makassar", name: "Makassar", latitude: -5.1477, longitude: 119.4327 },
  { id: "manado", name: "Manado", latitude: 1.4748, longitude: 124.8421 },
  { id: "ambon", name: "Ambon", latitude: -3.6954, longitude: 128.1814 },
  { id: "jayapura", name: "Jayapura", latitude: -2.5337, longitude: 140.7181 },
  { id: "medan", name: "Medan", latitude: 3.5952, longitude: 98.6722 },
  { id: "padang", name: "Padang", latitude: -0.9471, longitude: 100.4172 },
  { id: "pekanbaru", name: "Pekanbaru", latitude: 0.5071, longitude: 101.4478 },
  { id: "batam", name: "Batam", latitude: 1.0456, longitude: 104.0305 },
  { id: "palembang", name: "Palembang", latitude: -2.9761, longitude: 104.7754 },
  { id: "bandar-lampung", name: "Bandar Lampung", latitude: -5.3971, longitude: 105.266 },
];

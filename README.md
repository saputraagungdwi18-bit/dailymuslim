# Muslim Daily

Asisten ibadah harian untuk umat Islam. Dibangun dengan Next.js (App Router), TypeScript, Tailwind CSS, Supabase, Recharts, dan Lucide Icons.

## Status

- **Fase 1 (selesai):** fondasi, layout, navigasi responsif, tema gelap/terang, dashboard.
- **Fase 2 (kode selesai):** autentikasi email + password, profil, proteksi halaman, migrasi database dengan RLS.
- **Fase 3 (kode selesai):** lokasi (GPS atau pilihan kota), metode hitung, jadwal hari ini dan 7 hari, countdown, pengingat.
- **Fase 4 (kode selesai):** zikir harian dengan penghitung, progres tersimpan di Supabase, ringkasan di dashboard.
- **Fase 5 (kode selesai):** tracker ibadah harian, konsistensi 7 dan 30 hari, grafik, kalender aktivitas, rekap.
- **Fase 8 (kode selesai):** pengaturan terpusat: profil, lokasi, metode hitung, tema (disimpan ke akun), pengingat, dan keluar.
- **Belum dibangun:** Fase 6 (Al-Qur'an) dan Fase 7 (Doa).

## Setup Supabase

1. Buat project baru di https://supabase.com.
2. Buka **Project Settings > API**, lalu salin **Project URL** dan **anon public key**.
3. Buka **SQL Editor**, jalankan berurutan: `supabase/migrations/0001_init.sql`, `0002_prayer_settings.sql`, lalu `0003_grants.sql`. Urutannya penting. Tanpa 0003, penyimpanan lokasi dan progres gagal dengan error `permission denied` (42501).
4. Buka **Authentication > URL Configuration**. Isi **Site URL** dengan alamat aplikasi (misalnya `http://localhost:3000` saat lokal). Tambahkan `http://localhost:3000/auth/callback` dan alamat produksi `/auth/callback` ke **Redirect URLs**.
5. (Opsional) Di **Authentication > Providers > Email**, atur konfirmasi email sesuai kebutuhan.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local
# isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local
npm run dev
```

Buka http://localhost:3000. Jika variabel belum diisi, halaman masuk dan daftar menampilkan pesan setup.

**Jangan** memasukkan service role key ke `.env.local` maupun ke kode. Kunci itu melewati RLS.

Menjalankan unit test: `npm test`.

## Halaman

- `/daftar`, `/masuk`: autentikasi email + password. `/profil`: mengubah nama.
- `/` (Beranda, perlu login): salam, tanggal Masehi dan Hijriah, countdown, jadwal hari ini.
- `/jadwal` (publik): pilih lokasi, pilih metode hitung, jadwal hari ini, jadwal 7 hari, pengaturan pengingat.
- `/zikir` (publik): daftar kategori zikir. `/zikir/[kategori]`: zikir dengan penghitung. Tamu bisa membaca, tetapi hitungan hanya tersimpan setelah masuk.

## Lokasi dan metode

- **Deteksi lokasi** memakai `navigator.geolocation` setelah pengguna memberi izin. Jika ditolak atau gagal, pilih kota dari daftar di `lib/cities.ts`.
- Pengguna yang sudah masuk: lokasi dan metode disimpan di tabel `profiles` (kolom `kota`, `latitude`, `longitude`, `metode_hitung`).
- Tamu (belum masuk): hanya lokasi yang disimpan di `localStorage` perangkat. Data ibadah tidak pernah disimpan di sana.
- Koordinat kota di `lib/cities.ts` adalah perkiraan pusat kota. Verifikasi sebelum dipakai untuk jadwal resmi.

## Pengingat salat

Pengingat diatur per waktu salat (aktif atau nonaktif) dan menit sebelumnya (0, 5, 10, atau 15). Pengaturan disimpan di tabel `prayer_notification_settings`.

**Batasan yang perlu diketahui:**
- Pengingat hanya berbunyi selama aplikasi terbuka di browser.
- Pengingat **tidak** berjalan saat tab ditutup, saat browser dihentikan, atau pada sebagian perangkat seluler yang membatasi proses latar belakang.
- Untuk pengingat di latar belakang diperlukan service worker dan Web Push. Itu belum diimplementasikan.
- Izin notifikasi diminta saat pengguna mengaktifkan pengingat pertama kali. Jika diblokir, aktifkan kembali di pengaturan browser.
- Pengingat tamu tidak disimpan. Masuk diperlukan untuk menyimpan pengaturan pengingat.

## Sumber data

### Jadwal salat: Aladhan API

Dokumentasi: https://aladhan.com/prayer-times-api

- **Endpoint yang dipakai:** `GET https://api.aladhan.com/v1/calendar?latitude=&longitude=&month=&year=&method=`
  - Satu permintaan mengambil satu bulan. Bila rentang 8 hari (hari ini sampai besok, dan 7 hari untuk jadwal mingguan) melewati batas bulan, dua permintaan dikirim.
  - Hari ini, besok, dan jadwal mingguan memakai sumber yang sama. Countdown setelah Isya memakai Subuh besok dari data resmi, bukan perkiraan.
- **Parameter `method`:** ID metode dari `GET https://api.aladhan.com/v1/methods`. Daftar ada di `lib/methods.ts`.
  - **Kemenag RI = `method=20`** (Subuh 20°, Isya 18°). Ini metode resmi Aladhan untuk Indonesia.
  - Tidak perlu `method=99` dan `methodSettings` untuk Kemenag.
  - Metode yang tersedia: Kemenag (20), Muslim World League (3), ISNA (2), Umm al-Qura (4), JAKIM (17), MUIS Singapura (11), Univ. Islamic Sciences Karachi (1), Egyptian General Authority (5).
- **Format waktu:** respons berbentuk `"04:17 (WIB)"`. Label zona waktu dibuang oleh `parseAladhanTime`.
- **Zona waktu:** countdown memakai zona waktu perangkat. Untuk pengguna Indonesia dengan perangkat WIB, WITA, atau WIT, hasilnya sesuai. Jika zona waktu perangkat berbeda dari lokasi, waktu bisa meleset.

### Font

Plus Jakarta Sans dan Amiri, di-host sendiri lewat paket `@fontsource` (SIL Open Font License).

## Catatan

- Kutipan ayat, hadis, dan doa belum ditampilkan karena belum ada sumber API yang diverifikasi. Lihat aturan prompt.
- Kompas kiblat belum dibangun. Belum masuk daftar fase.
- Nilai `status` di `prayer_logs` (`dikerjakan`, `terlambat`, `tidak_dikerjakan`) masih sementara. Perlu dikonfirmasi.


## Zikir (Fase 4)

### PERLU VERIFIKASI SEBELUM RILIS

**Seluruh teks zikir di `lib/data/dhikr.ts` perlu diperiksa ulang oleh ustadz atau rujukan cetak resmi sebelum aplikasi dirilis.** Teks diambil dari sumber daring, bukan dari kitab cetak, dan sebagian besar transliterasinya masih mengikuti ejaan sumber berbahasa Inggris.

Entri yang diberi catatan verifikasi di kode (sembilan entri):
- Ayat Kursi: transliterasi di sumber terpotong.
- Al-Ikhlas: jumlah bacaan setelah salat berbeda antarwaktu. Target memakai 3 untuk pagi dan petang.
- Hasbiyallah: status sanad diperselisihkan ulama.
- Inni asbahtu: sumber menyebut 4 kali, dan bentuk petang belum dibuat sebagai entri terpisah.
- La ilaha illallah (10 kali setelah Magrib dan Subuh, dan 10 kali di pagi dan petang): jumlah bacaan perlu dicek.
- Subhanallah, Alhamdulillah, dan Allahu akbar (33 kali): sumber menyebut 33 kali untuk rangkaian tiga bacaan. Di aplikasi, tiap bacaan dihitung 33 kali. Perlu dicek.

### Sumber teks

- **Teks Arab dan rujukan hadis:** Hisnul Muslim (Sa'id bin Ali bin Wahf Al-Qahthani), bab 25 "Zikir setelah salam" dan bab 27 "Zikir pagi dan petang", sebagaimana disajikan di surahquran.com.
- **Terjemahan Indonesia:** PDF Hisnul Muslim terjemahan Indonesia yang diterbitkan di risala.prh.gov.sa.
- **Transliterasi:** sebagian dari surahquran.com (berbahasa Inggris), belum disesuaikan dengan ejaan Indonesia.

Sebagian entri tidak memiliki transliterasi lengkap di sumber. Pengguna tetap bisa membaca teks Arab dan terjemahannya.

### Data dan penyimpanan

- Progres disimpan di tabel `dhikr_progress` (user_id, dzikir_key, kategori, jumlah, target, tanggal). Baris unik per user, zikir, dan tanggal.
- Target diambil dari data zikir di server (`saveDhikrCount`), bukan dari klien.
- Hari baru dihitung dengan tanggal lokal pengguna, jadi progres mulai dari nol.
- Penyimpanan memakai antrean kecil dengan jeda 800 ms. Nilai terakhir dikirim saat pindah halaman, saat tab disembunyikan, atau saat halaman ditutup. Pengiriman saat penutupan tab bersifat best-effort.
- Dua tab yang dibuka bersamaan: nilai terakhir yang menang.
- RLS dari migrasi 0001 sudah mencakup `dhikr_progress`. Tidak ada migrasi 0003 yang diperlukan.

### Penghitung

- Tombol +1 besar untuk mobile. Tombol reset.
- Target tercapai ditandai dengan indikator selesai. Tidak ada suara atau notifikasi.
- Pengguna yang belum masuk melihat ajakan untuk masuk. Progres tidak disimpan ke `localStorage`.


## Tracker dan Pengaturan (Fase 5 dan 8)

- **Tracker** (`/tracker`) memakai tabel `ibadah_logs`. Satu baris per jenis per hari, dengan unique (user_id, jenis, tanggal). Batas per jenis ada di `lib/tracker.ts` dan juga dicek di server.
- Statistik memakai 7 dan 30 hari terakhir (bergulir), bukan minggu atau bulan kalender. Konsistensi dihitung dari persentase hari yang ada catatan.
- **Pengaturan** (`/pengaturan`) menyatukan profil, lokasi, metode, tema, pengingat, dan keluar.
- Tema disimpan di `profiles.tema`. Tema diterapkan saat aplikasi dibuka (`ThemeSync`), dan tombol tema di header juga menyimpannya untuk pengguna yang sudah masuk.
- Tidak ada migrasi baru untuk Fase 5 dan 8. Tabel dan grant-nya sudah ada dari 0001 dan 0003.

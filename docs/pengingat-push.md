# Pengingat lewat web push ([AG-59])

Tani Muda bisa dipasang ke Layar Utama (PWA) dan mengirim pengingat tugas kebun ke HP petani,
pagi dan sore, lewat web push. Dokumen ini menjelaskan bagian-bagiannya dan cara memasangnya di VPS.

## Bagian-bagiannya

| Bagian | Berkas |
| --- | --- |
| Manifest aplikasi | `frontend/public/manifest.webmanifest`, ditautkan di `index.html` |
| Service worker: terima push, ketuk notifikasi, cache cangkang aplikasi | `frontend/public/sw.js`, didaftarkan di `src/main.tsx` hanya di build |
| Langganan perangkat (nyalakan/matikan), petunjuk iPhone | `src/halaman/notifikasi.tsx`, `src/api/pwa.ts` |
| Kartu "Coba pengingat" (hanya build demo) | `src/halaman/notifikasi-demo.tsx` |
| Endpoint langganan | `POST`/`DELETE /api/v1/notifikasi/langganan` (`NotifikasiController`) |
| Logika tugas apa yang dikirim (port `lib/pengingat.ts`) | `app/Domain/Pengingat/IsiPengingat.php` |
| Jadwal pagi dan sore, anti kiriman ganda | `app/Domain/Pengingat/LayananPengingat.php`, tabel `log_notifikasi` |
| Pengirim push (minishlink/web-push) | `app/Domain/Pengingat/PengirimWebPush.php` |
| Perintah | `php artisan pengingat:kirim`, `php artisan pengingat:kunci-vapid` |
| Pengingat contoh demo | `POST /api/v1/demo/kirim-pengingat` (hanya saat rute demo aktif) |

## Kapan pengingat dikirim

Scheduler menjalankan `pengingat:kirim` setiap 15 menit. Jam dihitung menurut zona waktu tiap
pengguna:

- **Pagi:** sejak jam pagi siklus paling awal (bawaan 06.00) sampai sebelum 11.00. Isinya tugas
  terlambat lalu tugas hari ini dari semua siklus aktif; tugas berulang yang tertunggak disebut
  sekali; tipe tugas yang dimatikan di pengaturan siklus tidak ikut.
- **Sore:** sejak jam sore paling awal dari siklus yang menyalakannya (diatur petani 12.00–21.00,
  bawaan 16.00) selama 3 jam, hanya bila masih ada tugas hari ini yang belum selesai.
- **Pagi** juga dikirim selama 3 jam sejak jam pagi paling awal (diatur petani 04.00–11.00,
  bisa diketik sendiri di halaman Pengingat per siklus).
- **Pengingat buatan sendiri** (`pengingat_pribadi`, kartu "Pengingat buatan sendiri" di halaman
  Pengingat per siklus): judul, catatan, jam, dan sekali/setiap hari/setiap minggu. Dikirim pada
  harinya, sejak jamnya selama 1 jam, hanya untuk siklus yang masih aktif; setiap kemunculan dicatat
  di `log_notifikasi` supaya tidak ganda.

Setiap kiriman dicatat dulu di `log_notifikasi` (unik per pengguna, jenis, tanggal), jadi
pengguna menerima paling banyak satu pengingat pagi dan satu sore per hari. Langganan yang sudah
kedaluwarsa di layanan push dihapus otomatis. Bila izin ditolak, tugas hari ini tetap tampil sebagai
banner di Beranda (P0-13).

## Pemasangan

1. **Kunci VAPID.** Sekali saja: `php artisan pengingat:kunci-vapid`, lalu salin hasilnya:
   - `backend/.env`: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, dan `VAPID_SUBJECT`
     (`mailto:` alamat tim). Kunci privat jangan pernah di-commit.
   - `frontend/.env`: `VITE_VAPID_PUBLIC_KEY` = kunci publik yang sama. Build ulang frontend
     setelah mengubahnya.
   Jangan mengganti kunci setelah ada pengguna berlangganan: langganan lama tidak berlaku dan
   pengguna harus menyalakan pengingat lagi.
2. **HTTPS.** Push hanya jalan di HTTPS (atau `localhost` saat pengembangan).
3. **Cron di VPS** (pengguna yang menjalankan PHP-FPM, misalnya `www-data`):
   ```
   * * * * * cd /var/www/tani-muda/backend && php artisan schedule:run >> /dev/null 2>&1
   ```
   Lokal: `php artisan schedule:work`.
4. **Sertifikat CA untuk PHP.** Pengirim push membuka HTTPS ke layanan push (Google, Mozilla,
   Apple). Di Ubuntu sudah tersedia. Di Windows, isi `curl.cainfo` di `php.ini` dengan berkas CA
   (misalnya `C:/Program Files/Git/mingw64/etc/ssl/certs/ca-bundle.crt`); tanpa itu log berisi
   `cURL error 60` dan push tidak terkirim.

## Menguji

- Backend: `php vendor/bin/pest tests/Feature/PengingatPushTest.php tests/Unit/IsiPengingatTest.php`.
- Frontend: `npx vitest run src/api/pwa.test.ts src/halaman/notifikasi.test.tsx`.
- Langsung di peramban (build demo tersambung backend, `npm run demo:backend`): masuk sebagai Arif,
  buka Profil → Notifikasi, izinkan notifikasi, ketuk **Nyalakan pengingat di HP ini**, lalu
  **Kirim pengingat contoh sekarang**. Dengan data tiruan (`npm run preview:demo`), tombol yang sama
  menampilkan notifikasi lokal tanpa server.
- Jendela penyamaran (incognito) tidak bisa berlangganan push; pakai profil biasa.

## iPhone

Push di iPhone hanya jalan dari Tani Muda yang sudah dipasang ke Layar Utama (iOS 16.4 ke atas).
Halaman Notifikasi menampilkan langkah memasangnya bila dibuka dari Safari biasa.

## Pintasan aplikasi (Android)

Di Android, setelah Tani Muda dipasang ke Layar Utama lewat Chrome, menekan lama ikonnya
memunculkan empat pintasan dari `manifest.webmanifest` (`shortcuts`): Tugas hari ini (`/beranda`),
Kebun saya, Pesanan di sekitar, dan Belajar. Pintasan bisa diseret ke Layar Utama menjadi ikon
sendiri. Ikonnya di `public/ikon/pintasan-*.png` (192 px, latar penuh supaya aman untuk masker
ikon Android). Chrome memperbarui pintasan saat memeriksa ulang manifest aplikasi yang terpasang,
jadi perubahan bisa butuh beberapa waktu sampai muncul di HP. Widget Layar Utama belum didukung
Chrome Android untuk PWA; ringkasan tugas harian dibawa oleh pengingat push.

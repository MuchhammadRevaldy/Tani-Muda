# Prompt 1: Antigravity merekam footage demo

Tempel blok di bawah ke Antigravity, dengan folder repo `C:\Users\Sandy\Tani Muda` terbuka. Sebelum menempel, ganti `<SANDI_DEMO_PROD>` dengan sandi akun demo prod (nilai `SANDI_AKUN_DEMO` di VPS). Hasilnya klip `.mp4` dan berkas jejak `.json` di `docs/video/footage/`. Dua-duanya dipakai Remotion (Prompt 2) untuk efek zoom dan kamera yang mengikuti ketukan dan ketikan.

````text
Tugas: rekam footage demo aplikasi Tani Muda (repo ini) untuk video lomba. Footage dipakai Remotion,
jadi selain video, setiap klip WAJIB punya berkas jejak berisi waktu dan posisi setiap klik, ketuk,
dan ketikan, supaya Remotion bisa membuat efek zoom-in dan kamera berjalan mengikuti aksi.

## Alat
- Pakai Playwright (Node, chromium) lewat satu skrip `docs/video/rekam/rekam.mjs` (boleh pasang
  playwright sebagai devDependency di folder docs/video/rekam saja, jangan ubah package.json
  frontend/backend). Rekam video dengan `recordVideo`, lalu ubah ke MP4 H.264 30 fps memakai ffmpeg:
  `ffmpeg -y -i in.webm -r 30 -c:v libx264 -pix_fmt yuv420p -crf 18 out.mp4`.
- JANGAN mengubah kode aplikasi di frontend/ atau backend/, dan jangan commit apa pun.

## Dua sumber aplikasi
A. LOKAL, data tiruan (dipakai untuk hampir semua klip; data prod tidak boleh berubah):
   - Jalankan di folder frontend:
     `$env:VITE_SUMBER_DATA='tiruan'; $env:VITE_LABEL_PENAFIAN='mati'; $env:VITE_ANIMASI='nyala'; npx vite --port 5190 --strictPort`
   - Masuk akun demo lewat halaman `/akun-demo` (tombol "Masuk sebagai Arif", "Masuk sebagai Imas",
     "Masuk sebagai Ratna", "Masuk sebagai Budi", "Masuk sebagai Admin"). Proses masuk ini TIDAK ikut
     klip: lakukan dulu, lalu tandai titik mulai klip (lihat "Pemotongan").
   - Setiap klip memakai browser context baru supaya data tiruan segar.
B. PROD (hanya klip AI: deteksi foto dan asisten, karena di lokal AI memakai jawaban contoh):
   - https://www.tani-muda.my.id, masuk dengan username `petani-arif` dan sandi `<SANDI_DEMO_PROD>`
     (akun uji langsung masuk tanpa OTP). Jangan membuat pesanan, membeli, atau mengubah data lain di prod.

## Ukuran
- HP: viewport 390x844, deviceScaleFactor 3, isMobile true, hasTouch true, recordVideo size
  1170x2532. Setelah merekam klip pertama, ambil satu frame dengan ffmpeg dan pastikan tajam
  (teks 14–16px terbaca jelas saat diperbesar 2x). Bila buram, naikkan resolusi rekam atau rekam
  dengan CDP screencast pada skala perangkat, sampai tajam.
- Desktop: viewport 1440x900, deviceScaleFactor 2, recordVideo size 2880x1800 (periksa ketajaman sama).
- Tema TERANG (emulateMedia colorScheme 'light'), kecuali klip tampilan-tema.

## Kursor dan ketukan agar terlihat di video
- Suntikkan (addInitScript) penanda: lingkaran 28px semi transparan (warna #86C232, opacity .55,
  garis putih 2px) yang mengikuti pointer, dan riak membesar 0,35 dtk setiap pointerdown.
  Di klip HP penanda hanya muncul saat ketuk (seperti jari), di desktop selalu tampil sebagai kursor.
- Gerakkan pointer secara halus ke target (page.mouse.move dengan steps 25) sebelum klik/ketuk.
- Ketik dengan jeda per huruf 90 ms. Beri jeda 900 ms setelah setiap aksi dan 1500 ms setelah
  halaman baru tampil, supaya penonton sempat membaca.
- Gulir dengan mouse.wheel bertahap (delta 120 per 40 ms), bukan lompat.

## Berkas jejak (WAJIB)
Untuk setiap klip tulis `docs/video/footage/<id>.json`:
{
  "id": "<id>", "jenis": "hp" | "desktop",
  "viewport": { "w": 390, "h": 844 }, "video": { "w": 1170, "h": 2532 }, "durasi": <detik>,
  "peristiwa": [
    { "t": <detik sejak awal klip>, "aksi": "ketuk"|"klik"|"ketik"|"gulir"|"tampil"|"tunggu",
      "label": "<nama tombol/kolom, Bahasa Indonesia>",
      "kotak": { "x": , "y": , "w": , "h": }   // boundingBox elemen dalam piksel CSS viewport, SEBELUM aksi
    }
  ]
}
- `t` diukur dari frame pertama klip SETELAH dipotong (lihat di bawah). Catat waktu dengan jam yang
  sama dengan rekaman: simpan `performance.now()` di halaman saat titik mulai, lalu setiap peristiwa.
- Untuk "ketik", kotak = kolom isian, dan `t` = saat huruf pertama diketik; tambahkan "selesai".
- Untuk "tampil", catat elemen penting yang baru muncul (mis. total modal, saran pH, hasil deteksi,
  jawaban asisten) beserta kotaknya. Ini dipakai Remotion untuk zoom ke hasil.

## Pemotongan
Rekaman mentah mulai saat page dibuat. Catat titik mulai klip (setelah masuk akun dan halaman awal
klip tampil penuh), lalu potong dengan ffmpeg `-ss <detik>` dan buang 0,5 dtk terakhir yang kosong.

## Disembunyikan dari rekaman
- Panel atau tombol khusus pengembang/demo (mis. panel "Kode uji", pemilih akun demo, label
  "Mode demo"): sembunyikan dengan CSS yang disuntikkan, KECUALI saat perlu membaca kode OTP
  (baca kodenya dari panel lewat DOM, lalu sembunyikan panel sebelum mulai mengetik).
- Jangan rekam halaman /akun-demo.

## Daftar klip (id → yang direkam; target durasi)
1.  `landing` (desktop, lokal, belum masuk, ~14 dtk): buka `/`, tahan di hero 2 dtk (kartu contoh
    perhitungan), gulir pelan ke "Petani muda makin sedikit" (angka 21,93%), lalu ke
    "Pembeli pasti dulu, baru menanam".
2.  `daftar-otp` (hp, lokal, ~28 dtk): `/daftar` → isi username `rina.tani`, email
    `rina.tani@contoh.id`, nomor HP, sandi `RinaTani2027` (dan ulangi sandi bila ada), centang
    persetujuan → kirim → layar kode OTP tampil (catat "tampil") → baca kode dari panel Kode uji,
    sembunyikan panel → ketik 6 angka pelan → masuk → layar pilih peran → ketuk Petani → isi nama
    `Rina Agustina`, desa Kabupaten Klaten → Delanggu → Sabrang → simpan → Beranda tampil.
    (Sesuaikan nama kolom dengan yang tampil di layar; jangan menebak.)
3.  `hitung-modal` (hp, lokal, Arif, ~26 dtk): Beranda → buat siklus baru → Sawi hijau → lanjut →
    Bedengan → luas 20 m² → lanjut hitung modal → tahan di total modal, titik impas, dan
    "Kalau panen jelek" (catat "tampil" masing-masing) → Simpan rencana → pilih lahan → Hari ini →
    Simpan dan buat jadwal → jadwal tampil.
4.  `beranda` (hp, lokal, Arif, ~16 dtk): Beranda dari atas: penggaris umur tanam, tugas hari ini,
    cuaca, harga dari berita, level/poin; gulir pelan.
5.  `ukur-ph` (hp, lokal, Arif, ~12 dtk): siklus hidroponik → jadwal → tugas "Cek pH dan PPM" →
    Isi angka → pH 6,2, PPM 600 → saran muncul (tampil) → Simpan hasil.
6.  `deteksi` (hp, PROD, Arif, ~14 dtk): fitur deteksi dugaan penyakit → unggah foto
    `frontend/public/foto/komoditas/sawi.webp` → tunggu hasil → catat "tampil" pada hasil. Bila hasil
    lebih dari 20 dtk, potong waktu tunggu (catat titik potong di jejak sebagai "tunggu").
7.  `asisten` (hp, PROD, Arif, ~12 dtk): ketuk tombol asisten (ikon robot) → catat "tampil" pada
    label "Online" di kepala panel → ketik "Kapan pupuk pertama sawi?" → kirim → jawaban tampil.
8.  `pembeli-pesan` (desktop, lokal, Imas, ~14 dtk): Buat pesanan → Sawi hijau → jumlah per kiriman 10,
    harga per kg 5000 → lanjut bayar → pilih Berhasil → Bayar → status uang muka ditahan tampil.
9.  `petani-ambil` (hp, lokal, Arif, ~12 dtk): menu Pesanan → pesanan Kafe Daun Pagi (bayam) →
    "Lahanmu cukup" tampil → ambil → centang pernyataan → Setuju.
10. `kiriman-cair` (desktop, lokal, Imas, ~12 dtk): banner kiriman tiba → Periksa kiriman → foto dari
    petani → Terima semua → Konfirmasi terima → 5 bintang → Kirim nilai.
11. `stok-peta-chat` (desktop, lokal, Ratna, ~14 dtk): `/pembeli/peta` (titik petani) → `/pembeli/stok`
    (kartu stok) → tombol Chat → ketik "Halo Pak Arif, sawinya siap kirim?" → kirim.
12. `belajar` (hp, lokal, Arif, ~8 dtk): menu Belajar → daftar modul → buka satu modul.
13. `pengingat` (hp, lokal, Arif, ~14 dtk): Kebun → satu siklus → pengingat → nyalakan pagi dan sore,
    pilih jam sendiri dengan pemilih Jam/Menit → buat pengingat sendiri "Siram pagi" jam 06:30.
14. `tema-navbar` (hp, lokal, Arif, ~10 dtk): Profil → Tampilan → ganti ke gelap → kembali ke Beranda →
    seret penanda navigasi bawah dari Beranda ke Chat pelan (catat sebagai "ketuk" di awal dan akhir).
15. `admin` (desktop, lokal, Admin, ~14 dtk): `/admin` (pembeli menunggu verifikasi, gulir ke
    "Permintaan resep") → menu Petani → kartu "Permintaan pemulihan akun" → Proses → Setujui dan aktifkan.
16. `akun-nonaktif` (hp, lokal, Budi, ~8 dtk): Beranda Budi: banner "Akunmu dinonaktifkan sementara"
    dengan alasan (tampil).

## Selesai bila
- `docs/video/footage/` berisi 16 pasang `<id>.mp4` + `<id>.json`, dan `docs/video/footage/daftar.json`
  (id, jenis, durasi, ukuran video).
- Setiap jejak sudah dicek: ambil frame pada `t` peristiwa pertama dan pastikan kotaknya benar
  menutupi elemen (laporkan hasil cek singkat).
- Bila ada klip yang gagal (fitur tidak ada, galat), laporkan; jangan mengarang footage.
````

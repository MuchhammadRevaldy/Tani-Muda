# Prompt 2: Storyboard Remotion (target 5 menit)

**Bahan sebelum menempel prompt:**
- Footage dari Prompt 1 sudah ada di `docs/video/footage/`.
- Tiga gambar ada di `docs/video/gambar/`.
- Suara narasi dari `03-naskah-elevenlabs.md` (ElevenLabs, VoiceStudio, atau TTS lain) disimpan sebagai `docs/video/suara/S01` … `S19` berformat `.mp3` atau `.wav`.

Prompt ini bisa ditempel ke Antigravity juga, atau ke AI agent lain.

````text
Buat proyek Remotion (TypeScript, Remotion terbaru) di folder `docs/video/remotion/` untuk video demo
"Tani Muda", lomba Web Application Techcomfest 2027 (Sub-Tema 2 Economy & Digital Empowerment,
SDG 8). Juri menilai video: jelas, runtut, informatif, konsep mudah dipahami. Target 5 menit.

## Aset
- Salin ke `public/`: `docs/video/footage/*` → `public/footage/`, `docs/video/gambar/*` →
  `public/gambar/`, `docs/video/suara/*` (.mp3/.wav) → `public/suara/`, logo `frontend/public/logo/`
  (pakai berkas SVG/PNG logo Tani Muda yang ada; jangan menggambar ulang) → `public/logo/`.
- Musik latar opsional `public/musik.mp3` (bila tidak ada, lewati).
- Huruf Outfit lewat `@remotion/google-fonts/Outfit`.
- Warna: limau #86C232, hijau gelap #1F2A12, oranye #F27F3D, teks #2E3547, latar terang #F4F7EF,
  latar gelap #111720, kartu gelap #1A2230, teks pendukung #6B7280. Sudut kartu 24px, tombol pil.
- DILARANG: emoji, gambar hasil AI, ikon dari pustaka luar, foto stok, unsur promosi.
  Ikon = SVG garis sederhana buatan sendiri (stroke 1.8, ujung membulat).

## Komposisi
- "DemoTaniMuda" 1920x1080, 30 fps.
- Durasi tiap adegan dihitung di `calculateMetadata`: max(durasiMinimal adegan, durasi suara
  `public/suara/<id>.mp3` atau `<id>.wav` (pakai yang ada) + 0,8 dtk). Bila berkas suara tidak ada, pakai durasiMinimal. Ukur durasi
  audio dengan `@remotion/media-utils` (getAudioDurationInSeconds) atau `@remotion/media-parser`.
- Semua adegan di SATU berkas `src/storyboard.ts` (id, judul, keterangan bawah, durasiMinimal,
  tata letak, aset, efek kamera). Rangkai dengan `<TransitionSeries>` (fade/slide 12 frame).
- Suara: `<Audio src={staticFile('suara/<id>.<ekstensi yang ada>')} />` di awal tiap adegan (mulai frame 6).
  Musik volume 0.12, turun ke 0.05 selama ada suara, fade in 1 dtk dan fade out 2 dtk.

## Kamera (paling penting)
Buat komponen `Kamera` yang membungkus konten adegan dan menganimasikan `transform: scale() translate()`
dengan pegas halus (spring damping 200, mass 0.9) supaya terasa seperti kamera yang zoom in dan
berjalan mengikuti aksi:
- Masukan: daftar titik fokus { t (dtk), kotak {x,y,w,h} dalam koordinat konten, skala }.
- 0,5 dtk sebelum `t`, kamera mulai bergerak ke titik itu; tahan selama aksi; bila jarak ke titik
  berikutnya > 2,5 dtk, kamera mundur pelan ke skala 1 di antaranya; bila dekat, kamera MENGGESER
  langsung (pan) dari titik ke titik tanpa mundur. Jangan pernah menampilkan area di luar konten
  (clamp translate).
- Skala bawaan: ketuk/klik 1.7, ketik 2.1, tampil (hasil) 1.9, gulir 1.0.
- Sumber titik fokus untuk footage: berkas `public/footage/<id>.json` (bidang `peristiwa`,
  koordinat CSS viewport; ubah ke piksel video dengan skala video.w / viewport.w, lalu ke
  koordinat bingkai perangkat di layar).
- Untuk gambar diam, titik fokus ditulis manual di storyboard (persen dari gambar).
- Tambahkan sedikit motion blur saat pan cepat (opsional, `@remotion/motion-blur` CameraMotionBlur,
  samples 6) bila render masih cepat; bila berat, matikan.

## Komponen
- `BingkaiHp` (rasio 9:19.5, sudut 64px, bezel #0B0F14 14px, bayangan lembut) dan `BingkaiLaptop`
  (layar 16:10, bilah peramban sederhana bertuliskan "tani-muda.my.id"). Footage di dalamnya
  dengan `<OffthreadVideo muted>` objectFit cover.
- Bila klip lebih pendek dari adegan: tahan frame terakhir (`<Freeze>`). Bila lebih panjang: percepat
  sampai 1.4x (`playbackRate`), sisanya potong. Sesuaikan waktu jejak dengan playbackRate.
- `KeteranganBawah`: kartu kiri bawah, judul fitur 40px tebal + kalimat manfaat 30px, muncul
  bertahap (fade + naik 16px), tetap terbaca di atas footage.
- `Sorotan`: cincin limau berdenyut pada kotak tertentu + label kecil.
- `Langkah`: diagram langkah bernomor yang menyala satu per satu.
- `KotakPengganti`: bila berkas footage/gambar tidak ada, tampilkan kotak bergaris putus-putus
  berisi id dan judul adegan (render tetap jalan).

## Storyboard (durasiMinimal dalam detik; total ±300 dtk)
S01 `pembuka` 8 — latar gelap. Logo Tani Muda tumbuh dari tengah (scale spring), lalu teks kecil
    "Techcomfest 2027 · Web Application" dan "Dive into the Ultimate Tech Core of Digital Innovation".
S02 `angka` 12 — angka besar "21,93%" count-up (format Indonesia), keterangan "petani di Indonesia
    berusia 19–39 tahun", sumber "Sensus Pertanian 2023, BPS". Kamera zoom pelan 1.0→1.08.
S03 `masalah` 16 — empat kartu muncul satu per satu (ikon SVG + judul + satu kalimat):
    Pengetahuan terbatas · Modal tidak terukur · Jadwal perawatan terlupa · Pasar tidak pasti.
S04 `solusi` 14 — tagline "Bertani itu bisa untung, asal direncanakan." lalu empat langkah
    Belajar → Hitung → Rawat → Jual, lalu lencana "Sub-Tema 2 · Economy & Digital Empowerment · SDG 8".
S05 `landing` 12 — BingkaiLaptop, footage `landing`. Kamera mengikuti gulir, zoom ke angka 21,93%.
    Keterangan: "Halaman depan" | "Contoh perhitungan dihitung dari resep yang sama dengan kalkulator."
S06 `masuk-otp` 26 — layar terbagi tiga babak, kamera aktif sepanjang adegan:
    a) BingkaiHp footage `daftar-otp` sampai layar kode OTP tampil; kamera zoom 2.1 ke setiap kolom
       saat diketik (username, email, sandi) dan pan dari kolom ke kolom.
    b) Transisi geser ke BingkaiHp kedua berisi gambar `gambar/email-otp.png`: kamera mulai utuh,
       lalu zoom in ke judul email (y 13–16%) dan berjalan turun ke kode besar 459258 (y 44–48%),
       sorotan berdenyut pada kode. Label: "Kode dikirim ke email".
    c) Kembali ke footage `daftar-otp`: zoom 2.2 ke kolom OTP saat 6 angka diketik, lalu mundur
       saat pilih peran dan Beranda tampil.
    Keterangan: "Masuk aman" | "Username atau email dan sandi, lalu kode OTP lewat email."
    Catatan: kode di gambar email (459258) tidak harus sama dengan yang diketik di footage; jangan
    tampilkan keduanya berdampingan.
S07 `hitung` 26 — BingkaiHp footage `hitung-modal`; kamera mengikuti setiap ketukan; zoom 1.9 pada
    peristiwa "tampil" total modal, titik impas, dan "Kalau panen jelek".
    Keterangan: "Hitung modal dan titik impas" | "Sebelum menanam, petani tahu modal dan panen minimal agar tidak rugi."
S08 `beranda` 16 — BingkaiHp footage `beranda`, di sisi kanan muncul empat label beruntun
    (Umur tanam · Tugas hari ini · Cuaca desa · Harga pasar) yang tersambung garis tipis ke area
    footage saat kamera melewatinya.
    Keterangan: "Tahu hari ini harus apa" | "Jadwal tugas dibuat otomatis dari resep tanam."
S09 `ukur` 12 — footage `ukur-ph`; zoom ketik pada kolom pH/PPM, zoom tampil pada saran.
    Keterangan: "Angka ukur jadi saran" | "pH dan PPM langsung diterjemahkan menjadi tindakan."
S10 `deteksi` 14 — footage `deteksi`; zoom ke hasil deteksi.
    Keterangan: "Deteksi dugaan penyakit" | "Foto daun dianalisis AI, disertai langkah penanganan yang aman."
S11 `asisten` 12 — footage `asisten`; sorotan pada label "Online" di awal, lalu zoom ke jawaban.
    Keterangan: "Tanya Tani Muda" | "Asisten budidaya dengan pagar keamanan: tanpa dosis pestisida dan merek."
S12 `pesan-sebelum-tanam` 36 — tata letak: BingkaiLaptop kiri (pembeli) + BingkaiHp kanan (petani),
    diagram `Langkah` di atas: Pembeli memesan → Uang muka 20% ditahan → Petani mengambil sesuai lahan
    → Panen dikirim dengan foto → Dana cair. Putar berurutan `pembeli-pesan` (laptop aktif, HP redup),
    `petani-ambil` (HP aktif), `kiriman-cair` (laptop aktif); langkah yang sesuai menyala. Kamera
    zoom ke perangkat yang aktif dan mengikuti jejaknya.
    Keterangan: "Pesan Sebelum Tanam" | "Pembeli pasti dulu, baru menanam."
S13 `pasar` 14 — BingkaiLaptop footage `stok-peta-chat`; zoom ke titik peta, kartu stok, lalu kolom chat saat diketik.
    Keterangan: "Stok, peta, dan chat" | "Pembeli menemukan petani terdekat dan menghubunginya langsung."
S14 `belajar` 10 — footage `belajar`.
    Keterangan: "Belajar per tahap" | "Modul video singkat, bisa disimpan untuk ditonton tanpa sinyal."
S15 `pwa` 28 — tiga babak dalam BingkaiHp, dengan tiga poin teks di kiri yang menyala sesuai babak:
    a) gambar `gambar/pintasan-pwa.png`: zoom in ke ikon Tani Muda (x 40–55%, y 39–47%), lalu pan
       turun ke menu pintasan (Tugas hari ini, Kebun saya, Pesanan di sekitar, Belajar; y 49–68%).
       JANGAN tampilkan bagian "Uninstall" dan "More features" (potong/clamp di y < 72%).
       Poin: "Terpasang di layar utama seperti aplikasi, dengan pintasan langsung".
    b) footage `pengingat`: kamera mengikuti pengaturan jam.
       Poin: "Atur pengingat pagi, sore, atau jam sendiri".
    c) ANIMASI notifikasi (dibuat dengan komponen React, bukan rekaman), sekitar 8 dtk, di dalam
       BingkaiHp, tema gelap, meniru Android:
       1. Layar utama: wallpaper gradasi gelap (#111720 → #1A2230) dengan pola daun SVG samar,
          bilah status (jam 17.58, sinyal, wifi, baterai), tanggal "Jum, 18 Des" dan jam besar
          "17.58" (Outfit 600), dan beberapa ikon aplikasi kosong berbentuk kotak bulat abu-abu
          (tanpa logo merek lain). Ikon Tani Muda (logo-ikon.svg di kotak limau) ada di baris ikon.
       2. Notifikasi heads-up turun dari atas: kartu #2A303B sudut 28px, ikon Tani Muda kiri,
          judul "Masih ada tugas kebun hari ini", sumber "· www.tani-muda.my.id", isi
          "Siangi rumput, Panen, dan 6 lainnya.", waktu "sekarang". Masuk dengan spring
          translateY(-120% → 0) + sedikit overshoot, tahan 1,2 dtk.
       3. Panel notifikasi ditarik ke bawah, seperti video referensi: lapisan gelap tembus pandang
          dengan blur latar (backdrop) bergerak dari atas ke bawah mengikuti spring (0 → 100% tinggi
          layar dalam 0,6 dtk). Kartu heads-up ikut menempel ke posisinya di dalam panel. Di atas
          panel: jam "17.58" besar dan tanggal. Di bawahnya, kartu Tani Muda, lalu satu kartu
          netral samar (tanpa teks bermakna) supaya tampak seperti daftar.
       4. Kamera zoom 1.8 ke kartu Tani Muda dan sorotan berdenyut sekali.
       Bila ada `gambar/notifikasi-layar-kunci.png`, boleh dipakai sebagai frame penutup 1 dtk
       (sudah diburamkan bagian pribadinya), tetapi tampilkan hanya area jam dan notifikasi
       Tani Muda (y 5–13% dan 33–40%).
       Poin: "Notifikasi muncul walau HP terkunci".
    Keterangan: "Progressive Web App" | "Satu kode untuk HP dan laptop, tanpa unduh dari Play Store."
S16 `tampilan` 10 — footage `tema-navbar`; kamera mengikuti penanda navigasi yang diseret.
    Keterangan: "Nyaman dipakai" | "Mode terang dan gelap, navigasi yang bisa diseret, responsif."
S17 `admin` 16 — BingkaiLaptop footage `admin`, lalu BingkaiHp kecil masuk dari kanan berisi
    `akun-nonaktif` (banner alasan).
    Keterangan: "Panel admin dan penyuluh" | "Verifikasi pembeli, sengketa, pemulihan akun, dan permintaan resep."
S18 `teknologi` 12 — kisi enam kartu muncul bergelombang: React + Vite + Tailwind CSS · Laravel 13 +
    MariaDB · PWA: Service Worker + Web Push · AI kompatibel OpenAI · Vercel + VPS lewat Cloudflare
    Tunnel · Keamanan: OTP email, batas percobaan, dana ditahan sampai konfirmasi.
S19 `penutup` 10 — latar gelap, logo, tagline, lalu "www.tani-muda.my.id" dan
    "github.com/MuchhammadRevaldy/Tani-Muda" dan "Tim: <NAMA TIM>".

## Selesai bila
- `npx remotion studio` tanpa galat, termasuk bila sebagian footage/suara belum ada.
- `npx remotion render DemoTaniMuda out/demo-tani-muda.mp4 --codec h264 --crf 20` berhasil;
  durasi 4:45–5:30.
- Zoom tidak pernah memperlihatkan tepi hitam di luar konten; teks keterangan tidak tertutup.
- Bagian pribadi di gambar notifikasi selalu buram di setiap frame; animasi notifikasi S15 tidak
  memuat nama aplikasi atau orang lain.
- README singkat: cara mengganti footage/suara, mengubah durasi, dan merender.
````

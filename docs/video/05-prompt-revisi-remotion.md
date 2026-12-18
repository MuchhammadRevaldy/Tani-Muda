# Prompt 4: Revisi video demo (ilustrasi per kata, latar tenang, label fitur baru)

Tempel blok di bawah ke Antigravity, dengan repo di branch `prod` yang sudah di-pull.

````text
Revisi proyek Remotion `docs/video/remotion/` (video demo Tani Muda, 19 adegan, suara di
public/suara/S01–S19.mp3). Durasi tetap mengikuti suara. Footage aplikasi dan efek kamera zoom/pan
yang sudah ada DIPERTAHANKAN. Yang diubah: pembuka (S01–S04), label fitur di kiri bawah, adegan
teknologi (S18), penutup (S19), dan semua adegan mendapat ilustrasi per kata.
Jangan mengubah apa pun di frontend/, backend/, atau video/ (folder teaser Oktober, hanya dibaca).

## Masalah versi sekarang (hasil review)
1. Pembuka S01–S04 terasa kosong dan generik: layar gelap dengan cahaya samar dan logo di tengah,
   kartu teks di atas latar polos, label pil berhuruf kapital, kutipan besar bertanda petik, dan
   langkah Belajar/Hitung/Rawat/Jual yang nyaris tak terlihat (kontras sangat rendah). Tidak ada
   satu pun ilustrasi, jadi juri hanya membaca teks.
2. Kartu masalah S03 tersusun 2x2 tetapi sempat hanya tiga kartu dengan satu kuadran kosong.
3. Label fitur kiri bawah (kotak gelap, garis limau, judul + kalimat panjang) sama persis di semua
   adegan, menutupi footage, dan kalimatnya terlalu panjang untuk dibaca sambil mendengar narasi.
4. S18 berupa enam kartu identik (ikon + judul + kalimat): pola template, tidak menjelaskan arsitektur.

## Acuan gaya: teaser Oktober (folder video/, baca saja)
Teaser memakai metode yang ingin dipakai lagi:
- `video/src/v2/Panggung.tsx`: `JudulKata` dan `kataJudul()`. Setiap kata judul muncul tepat saat
  kata itu diucapkan (pegas naik + sedikit miring), kata kunci berwarna oranye.
- `video/src/v2/ilustrasi/` (Benda, Benda2, Benda3, Sosok) dan `video/src/v2/IkonTani.tsx`:
  ilustrasi datar SVG buatan sendiri (kalkulator, koin, brankas bergembok, kertas pH, tunas tumbuh,
  dan lain-lain). Satu frasa = satu objek yang muncul saat diucapkan.
- `video/src/v2/gerak.ts` (pegas, ayun, kamera), `LogoAsli.tsx` (logo asli yang bisa dirakit per
  bagian), `Sapuan.tsx` (transisi sapuan bukit), `Subtitel.tsx`.
- Waktu per kata didapat dari whisper.cpp: `video/scripts/transkrip-whisper.mjs` dan
  `video/scripts/selaraskan-narasi.mjs`.
Salin (jangan impor lintas folder) komponen yang dibutuhkan ke `docs/video/remotion/src/teaser/`,
lalu sesuaikan. Sebutkan asal berkas di komentar kepala.

PERBEDAAN dari teaser: latar JANGAN seramai sawah teaser (langit, awan, matahari, alur tanah,
pohon). Pakai "latar tenang":
- Terang (bawaan): krem #F4F7EF polos, satu garis bukit landai sangat pucat (#E3EDD3) di 18% bawah,
  tekstur bintik halus 3% opacity. Tanpa awan, matahari, pohon, atau alur tanah.
- Gelap (hanya S01 dan S19): #111720 dengan garis bukit #1A2230 yang sama.
- Ikon melayang paling banyak 2 per adegan, kecil, opacity 0.5, bergerak pelan. Fokus mata harus di
  footage, judul, dan ilustrasi utama.

## Langkah 1: waktu per kata
- Pakai @remotion/install-whisper-cpp (model small, bahasa id) untuk mentranskrip S01–S19, lalu
  jajarkan dengan teks naskah `docs/video/03-naskah-elevenlabs.md` (baris setelah "> ") seperti
  `selaraskan-narasi.mjs` (pemrograman dinamis per kata, supaya salah dengar whisper tidak mengubah
  teks). Simpan `src/data/kata-suara.json`: { S01: [{ teks, mulai, selesai }...], ... } dalam detik.
- Sediakan fungsi `frameKata(adegan, kata, ke?)` untuk mencari frame sebuah kata kunci.
- Bila whisper gagal di mesin ini, perkirakan waktu kata dari durasi audio dibagi rata per suku kata,
  lalu laporkan.

## Langkah 2: label fitur baru (ganti KeteranganBawah)
Hapus kotak gelap kiri bawah. Ganti dengan tata letak terbagi: perangkat (HP/laptop) di satu sisi,
teks di sisi lain di ruang kosong latar tenang, tidak pernah menutupi footage.
- Baris kecil: nomor bab dan kata kunci, mis. "03 · Hitung" (24px, 600, warna limau tua #4E7A12,
  angka tabular), muncul saat adegan mulai.
- Judul fitur 64–72px, 800, warna teks #2E3547, maksimal 5 kata, muncul per kata mengikuti ucapan
  (JudulKata). Satu kata kunci oranye #F27F3D.
- Di bawahnya 1–3 ilustrasi kecil (120–180px) yang masing-masing muncul saat kata kuncinya diucapkan,
  dengan label 2–3 kata (28px, 600). Tidak ada kalimat panjang.
- Subtitel narasi di tengah bawah tanpa kotak (gaya Subtitel teaser, 34px, teks gelap dengan pinggir
  putih tipis; di adegan gelap teks putih dengan pinggir gelap), maksimal 2 baris, berganti per frasa.
  Bisa dimatikan lewat prop `subtitel`.

## Langkah 3: isi tiap adegan (kata kunci → ilustrasi, muncul saat kata itu diucapkan)
Gunakan ilustrasi teaser yang sudah ada bila cocok; bila tidak ada, gambar baru dengan gaya sama
(SVG datar, sudut membulat, bayangan bawah lembut, palet limau #86C232, hijau gelap #1F2A12,
oranye #F27F3D, coklat tanah #8A5A3B, krem). Tanpa emoji, gambar AI, pustaka ikon, atau foto stok.

S01 (gelap): logo dirakit per bagian (LogoAsli) saat "Tani Muda"; "anak muda" → sosok petani muda
    (Sosok) masuk dari kiri; "belajar" → buku terbuka; "menjual hasil panen" → keranjang sayur.
    Judul per kata: "Teman anak muda bertani".
S02 (terang): angka 21,93% count-up besar; di sampingnya kisi 10x10 sosok kecil, 22 sosok berwarna
    limau (muda), sisanya abu; saat "semakin sedikit" sosok limau berkedip lalu beberapa memudar.
    Sumber kecil "Sensus Pertanian 2023, BPS".
S03: empat ketidakpastian sebagai objek (bukan kartu teks), muncul tepat saat disebut, tersusun
    melengkung di sekitar satu sosok petani muda yang bingung (tanda tanya kecil):
    "Pengetahuan" → buku tertutup bertanda tanya; "Modal" → kalkulator dengan tanda tanya;
    "Jadwal" → kalender dengan halaman lepas; "pasar"/"tengkulak" → timbangan miring dan truk kecil.
    Label 2 kata di bawah tiap objek. Keempatnya harus lengkap sebelum adegan berakhir.
S04: tunas di tengah tumbuh bertahap; empat stasiun di lintasan melingkar menyala satu per satu saat
    diucapkan: Belajar (buku + tombol putar), Hitung (kalkulator), Rawat (gembor menyiram),
    Jual (keranjang + koin). Lalu tagline per kata "Bertani itu bisa untung, asal direncanakan."
    tanpa tanda petik. Lencana kecil di bawah: "Sub-Tema 2 · SDG 8". Kontras ikon langkah normal.
S05–S17 (footage): pertahankan perangkat dan kamera. Tambah label fitur baru dan ilustrasi kecil
    sesuai kata kunci narasi:
    S05 "contoh perhitungan" → kertas hitung; "kalkulator" → kalkulator.
    S06 "username" → kartu identitas; "kode O-T-P"/"email" → amplop dengan kode; "lima menit" →
        jam pasir; "petani" → sosok petani.
    S07 "benih" → bungkus benih; "pupuk" → karung pupuk; "total modal" → tumpukan koin;
        "titik impas" → timbangan seimbang; "panen kurang baik" → awan hujan; "jadwal" → kalender.
    S08 "umur tanaman" → tunas dengan penggaris hari; "cuaca" → awan dan matahari kecil;
        "harga pasar" → label harga.
    S09 "pH" → kertas pH (ada di teaser); "saran" → lampu ide.
    S10 "memotretnya" → kamera; "dugaan penyakit" → daun berbercak dengan kaca pembesar.
    S11 "asisten" → balon obrolan dengan titik hijau "online"; "tanpa dosis pestisida" → botol
        semprot dicoret halus.
    S12 lima langkah sebagai jalur ilustrasi di atas perangkat (bukan kotak teks): pembeli (sosok +
        toko) → uang muka dua puluh persen (koin masuk brankas bergembok, ada di teaser) → petani
        (sosok + cangkul) → foto kualitas (kamera + keranjang) → dana cair (gembok terbuka, koin ke
        petani). Setiap langkah menyala saat diucapkan dan sinkron dengan klip yang sedang diputar.
    S13 "peta" → pin peta; "stok" → peti sayur; "chat" → balon obrolan.
    S14 "modul video" → tombol putar; "tanpa sinyal" → ikon sinyal dicoret dengan tanda centang.
    S15 pertahankan animasi notifikasi; "layar utama" → ikon aplikasi; "pengingat" → lonceng;
        "terkunci" → gembok HP.
    S16 "terang dan gelap" → matahari/bulan berganti; "digeser" → jari menggeser.
    S17 "verifikasi" → lencana centang; "sengketa" → timbangan; "menonaktifkan" → gembok akun;
        "pemulihan" → panah putar balik; "permintaan resep" → buku resep.
S18: ganti kisi enam kartu dengan diagram arsitektur bergambar yang tersusun per kata:
    "React" → HP dan laptop di kiri berlabel "React + Vite + Tailwind"; "Laravel" → server di kanan
    berlabel "Laravel 13 + MariaDB"; "service worker" dan "web push" → lonceng di HP; "Vercel" →
    awan di tengah atas; "server pribadi" → garis terowongan dari awan ke server berlabel
    "Cloudflare Tunnel"; "keamanan berlapis" → perisai menutupi jalur data. Garis penghubung
    tergambar (stroke draw) saat komponennya disebut.
S19 (gelap): logo dirakit, tagline per kata, baris kecil tunas tumbuh di garis bukit, lalu
    "www.tani-muda.my.id", "github.com/MuchhammadRevaldy/Tani-Muda", "Tim UntechUntechSawit".

## Transisi dan tempo
- Antaradegan pakai sapuan bukit (Sapuan teaser) berwarna latar tenang, 14 frame.
- Setiap ilustrasi masuk dengan pegas (skala 0.6 → 1, naik 30px), diam mengayun sangat pelan
  (amplitudo ≤ 4px), keluar memudar saat adegan berakhir. Tidak ada objek yang bergerak terus-menerus
  tanpa alasan.

## Pemeriksaan sebelum render akhir
1. Buat lembar kontak: satu frame di 15%, 50%, dan 85% tiap adegan (npx remotion still), gabungkan
   jadi `out/lembar-kontak.png`. Periksa sendiri:
   - tidak ada teks atau ilustrasi yang menutupi footage atau terpotong tepi layar;
   - tidak ada kuadran kosong di S03 dan S18;
   - kontras teks memadai (teks kecil ≥ 4.5:1 terhadap latar);
   - setiap ilustrasi muncul dalam ±0,15 dtk dari kata kuncinya (cek 5 sampel di kata-suara.json);
   - bagian pribadi gambar notifikasi tetap buram.
2. Render: `npx remotion render DemoTaniMuda out/demo-tani-muda.mp4 --codec h264 --crf 20`.
3. Laporkan: durasi akhir, adegan yang berubah, ilustrasi baru yang dibuat, dan hasil pemeriksaan.
4. Commit di branch prod dengan pesan Bahasa Indonesia, lalu push. Jangan commit out/ dan node_modules/.
````

# Prompt video demo Tani Muda (Remotion)

Dua bagian:

1. **Daftar rekaman layar**: rekam dulu, karena Remotion tidak bisa merekam aplikasi.
2. **Prompt Remotion**: tempel ke AI agent (Claude Code atau yang lain) di folder kosong.

Rekaman layar dari bagian 1 disalin ke `public/rekaman/` proyek Remotion. Selama rekaman belum ada, video tetap bisa dirender dengan kotak pengganti.

Ketentuan rulebook Techcomfest 2027:

- Tidak ada batas durasi video demo.
- Video demo dinilai 20%: harus "jelas, runtut, dan informatif" dan "konsep produk mudah dipahami".
- Video diunggah lewat Google Drive dengan akses viewer.
- Batas pengumpulan: **18 Desember 2026 pukul 23.59 WIB**.

Target video ini **sekitar 3,5 menit**. Juri menonton banyak video, jadi lebih pendek dan padat lebih baik.

---

## Bagian 1: Daftar rekaman layar (rekam sebelum render)

**Cara merekam:**

- Rekam dari situs prod `https://www.tani-muda.my.id` dengan OBS atau Xbox Game Bar (Win+G).
- Tema terang lebih jelas di video.
- **Rekaman HP:** rekam layar HP sungguhan (perekam layar Android, 1080×2400), atau Chrome DevTools mode perangkat 390×844 lalu rekam jendelanya.
- **Rekaman desktop:** jendela 1440×900, zoom 100%.
- **Kursor dan klik:** gerakkan pelan, jeda 1 detik setelah tiap klik.
- **Durasi:** setiap klip 8 sampai 30 detik.
- **Nama file:** simpan persis seperti di tabel.

| File | Layar | Isi yang direkam |
| --- | --- | --- |
| `01-halaman-depan.mp4` | desktop | Halaman depan: gulir dari hero dan contoh perhitungan ke bagian masalah, lalu "Pembeli pasti dulu, baru menanam". |
| `02-masuk.mp4` | HP | Masuk dengan username + sandi, lalu isi kode OTP dari email. |
| `03-hitung-modal.mp4` | HP | Buat siklus baru → Sawi hijau → Bedengan → luas 20 m² → total modal, titik impas, "Kalau panen jelek" → Simpan rencana → pilih lahan → Simpan dan buat jadwal. |
| `04-beranda-petani.mp4` | HP | Beranda Arif: penggaris umur tanam, tugas hari ini, cuaca desa, harga dari berita, level dan lencana. |
| `05-ukur-ph.mp4` | HP | Tugas "Cek pH dan PPM" → isi angka → saran muncul → simpan. |
| `06-deteksi-foto.mp4` | HP | Deteksi dugaan penyakit: unggah atau ambil foto daun → hasil. |
| `07-chatbot.mp4` | HP | Buka asisten (ikon robot): status "Online" di kepala, tanya satu pertanyaan budidaya, jawaban muncul. |
| `08-pembeli-pesan.mp4` | desktop | Pembeli (Ratna/Imas) membuat pesanan → bayar uang muka 20% (ditahan). |
| `09-petani-ambil.mp4` | HP | Petani buka Pesanan → "Lahanmu cukup" → ambil sejumlah kg → setuju. |
| `10-kiriman-cair.mp4` | desktop | Pembeli memeriksa kiriman (foto dari petani) → konfirmasi terima → beri nilai → dana cair. |
| `11-stok-peta-chat.mp4` | desktop | Pembeli: peta petani sekitar → stok siap jual → Chat ke petani. |
| `12-belajar.mp4` | HP | Menu Belajar: daftar modul per tahap, putar satu video. |
| `13-pasang-pwa.mp4` | HP | Profil → Pasang aplikasi di HP → dialog pasang → ikon Tani Muda di layar utama → buka dari ikon (layar penuh tanpa bilah alamat). |
| `14-pengingat-push.mp4` | HP | Atur pengingat (pagi, sore, atur sendiri dengan pemilih jam) → kunci HP → notifikasi Tani Muda muncul di layar kunci → ketuk → aplikasi terbuka di Beranda. |
| `15-mode-gelap.mp4` | HP | Ganti tema terang/gelap di Profil → Tampilan. Seret navigasi bawah antarmenu. |
| `16-admin.mp4` | desktop | Admin: verifikasi pembeli (4 menunggu) dan permintaan resep di dashboard → Petani → permintaan pemulihan Budi → setujui. |
| `17-akun-nonaktif.mp4` | HP | Masuk sebagai Budi: banner alasan nonaktif → Ajukan pemulihan akun. |

Bila waktu mepet, yang wajib hanya 01, 03, 04, 08, 09, 10, 13, 14. Klip lain boleh dilewati; adegannya akan menampilkan kotak pengganti, jadi hapus adegan itu dari `naskah.ts`.

**Narasi (opsional):** rekam suara per adegan dengan HP (teks narasi ada di prompt), simpan sebagai `public/suara/<id-adegan>.mp3`. Tanpa suara, video tetap jelas karena teks keterangan tampil di layar.

**Musik latar (opsional):** satu file bebas royalti, misalnya dari YouTube Audio Library, sebagai `public/musik.mp3`.

---

## Bagian 2: Prompt untuk AI agent (tempel apa adanya)

````text
Buat proyek Remotion (TypeScript, Remotion versi terbaru) untuk video demo aplikasi web "Tani Muda"
untuk lomba Web Application Techcomfest 2027. Bahasa semua teks di layar: Bahasa Indonesia.

## Tujuan video
Juri menilai: video "jelas, runtut, dan informatif", konsep produk mudah dipahami, kesesuaian tema
(Sub-Tema 2 Economy & Digital Empowerment, SDG 8 Decent Work and Economic Growth), dan fungsi
aplikasi. Video harus menceritakan MASALAH → SOLUSI → ALUR PAKAI → FITUR → TEKNOLOGI → PENUTUP.

## Spesifikasi teknis
- Satu komposisi utama "DemoTaniMuda": 1920x1080, 30 fps, durasi dihitung dari jumlah durasi adegan
  di naskah (target sekitar 210 detik).
- Semua adegan didefinisikan di SATU berkas data `src/naskah.ts` (array objek: id, judul, keterangan
  layar, narasi, durasiDetik, jenis tampilan, file rekaman, sorotan). Mengubah urutan atau durasi
  cukup di berkas itu.
- Rangkai adegan dengan `<TransitionSeries>` dari `@remotion/transitions` (fade dan slide pendek,
  12–15 frame).
- Rekaman layar dimuat dengan `<OffthreadVideo src={staticFile('rekaman/NAMA.mp4')} muted />`.
  Bila berkas tidak ada, tampilkan kotak pengganti bergaris putus-putus berisi nama berkas dan
  judul adegan (cek keberadaan lewat `getStaticFiles()`), supaya video tetap bisa dirender
  sebelum semua rekaman siap.
- Bingkai perangkat digambar dengan CSS/SVG (bukan gambar):
  - `BingkaiHp`: rasio 9:19.5, sudut membulat 56px, bezel gelap tipis, tinggi sekitar 900px,
    rekaman di dalamnya `objectFit: cover`.
  - `BingkaiLaptop`: layar 16:10 dengan bilah peramban sederhana (tiga titik dan kolom alamat
    berisi "tani-muda.my.id").
- `Sorotan`: lingkaran atau kotak bersudut membulat yang berdenyut pelan di koordinat tertentu
  (persen dari bingkai) + label pendek di sampingnya, muncul pada detik tertentu dalam adegan.
- Teks keterangan di bawah (lower third) di setiap adegan demo: judul fitur (tebal) + satu kalimat
  manfaat.
- Narasi opsional: bila `public/suara/<id>.mp3` ada, putar dengan `<Audio>`; bila tidak ada, lewati.
- Musik latar opsional `public/musik.mp3`: volume 0.12, naik pelan 1 detik di awal, turun
  2 detik di akhir, dan turun ke 0.06 selama ada narasi.
- Animasi memakai `spring()` dan `interpolate()`; teks muncul bertahap (fade + naik 16px).
  Hindari gerakan berlebihan; tempo tenang dan profesional.
- Angka yang dihitung naik (count-up) memakai format Indonesia (koma desimal, titik ribuan).

## Identitas visual (samakan dengan aplikasi)
- Huruf: Outfit (`@remotion/google-fonts/Outfit`), berat 400/500/600/700.
- Warna:
  - hijau limau utama #86C232
  - hijau gelap untuk teks di atas limau #1F2A12
  - oranye aksen #F27F3D
  - teks gelap #2E3547
  - latar terang #F4F7EF
  - latar gelap #111720
  - kartu gelap #1A2230
  - teks pendukung #6B7280
- Sudut kartu 24px, tombol berbentuk pil, bayangan lembut 0 24px 48px rgba(46,53,71,.10).
- Logo: tulisan "Tani Muda" dengan ikon tunas dua daun sederhana (gambar dengan SVG path,
  hijau limau).
- DILARANG: emoji, gambar hasil AI, ikon dari pustaka luar, foto stok. Semua ikon digambar sebagai
  SVG garis sederhana (stroke 1.8, ujung membulat) di dalam proyek.
- Tidak ada unsur promosi atau ajakan membeli (aturan lomba).

## Naskah adegan (isi src/naskah.ts dengan ini; teks boleh dirapikan, makna jangan diubah)

1. `pembuka` (6 dtk, tampilan judul, latar gelap)
   Logo Tani Muda muncul, lalu "Dive into the Ultimate Tech Core of Digital Innovation" kecil di atas,
   dan "Techcomfest 2027 · Web Application".
   Narasi: "Kenalkan, Tani Muda."

2. `angka` (10 dtk, tampilan angka besar)
   Angka "21,93%" count-up, keterangan "petani di Indonesia berusia 19–39 tahun",
   sumber kecil "Sensus Pertanian 2023, BPS".
   Narasi: "Hanya sekitar satu dari lima petani di Indonesia berusia di bawah empat puluh tahun. Petani muda makin sedikit."

3. `masalah` (16 dtk, empat kartu muncul bergantian)
   Judul "Empat ketidakpastian yang membuat anak muda ragu bertani":
   - Pengetahuan terbatas: pemula menanam dengan coba-coba.
   - Modal tidak terukur: tidak tahu kebutuhan benih, pupuk, dan biayanya.
   - Jadwal perawatan terlupa: terlambat pupuk atau cek hama menurunkan hasil.
   - Pasar tidak pasti: bergantung pada tengkulak.
   Narasi: "Mereka ragu karena empat hal: tidak tahu caranya, tidak tahu modalnya, lupa jadwal rawatnya, dan tidak pasti siapa pembelinya."

4. `solusi` (12 dtk)
   Tagline besar "Bertani itu bisa untung, asal direncanakan."
   Empat langkah melingkar: Belajar → Hitung → Rawat → Jual.
   Lencana "Sub-Tema 2 · Economy & Digital Empowerment · SDG 8".
   Narasi: "Tani Muda menemani petani muda di empat langkah itu: belajar, menghitung, merawat, dan menjual, dalam satu aplikasi web yang bisa dipasang di HP."

5. `halaman-depan` (10 dtk, laptop, rekaman 01-halaman-depan.mp4)
   Keterangan: "Contoh perhitungan nyata, bukan angka tempelan" | "Angka di halaman depan dihitung dari resep yang sama dengan kalkulator."

6. `masuk` (9 dtk, HP, 02-masuk.mp4)
   Keterangan: "Masuk aman" | "Username atau email + sandi, lalu kode OTP ke email. Pilih peran: petani, pembeli, penyuluh, admin."

7. `hitung` (20 dtk, HP, 03-hitung-modal.mp4, sorotan di total modal dan titik impas)
   Keterangan: "Hitung modal dan titik impas sebelum menanam" | "Dari resep tanam: kebutuhan benih dan pupuk, total modal, panen minimal agar tidak rugi, dan skenario panen jelek."
   Narasi: "Sebelum menanam, petani tahu modalnya dan berapa kilo yang harus terjual supaya tidak rugi. Setelah disimpan, jadwal tugas dibuat otomatis dari resep."

8. `beranda` (14 dtk, HP, 04-beranda-petani.mp4)
   Keterangan: "Tahu hari ini harus apa" | "Penggaris umur tanam, tugas hari ini, cuaca desa, harga pasar dari berita, poin dan lencana."

9. `rawat` (18 dtk, layar terbagi: dua HP berdampingan, 05-ukur-ph.mp4 dan 06-deteksi-foto.mp4)
   Keterangan: "Teman saat merawat" | "Angka pH dan PPM langsung jadi saran. Foto daun untuk mendeteksi dugaan penyakit."

10. `asisten` (10 dtk, HP, 07-chatbot.mp4, sorotan di label "Online")
    Keterangan: "Tanya Tani Muda" | "Asisten budidaya menjawab dari panduan Tani Muda, dengan pagar keamanan: tanpa dosis pestisida dan merek dagang."

11. `pesan-sebelum-tanam` (32 dtk, gabungan laptop dan HP: 08, 09, 10 berurutan, ditambah diagram lima langkah di sisi kanan yang menyala sesuai klip)
    Lima langkah: Pembeli memesan → Uang muka 20% ditahan → Petani menanam dengan pengingat → Panen dikirim dengan foto → Dana cair setelah dikonfirmasi.
    Keterangan: "Pesan Sebelum Tanam" | "Pembeli pasti dulu, baru menanam. Petani hanya mengambil sebanyak kemampuan lahannya."
    Narasi: "Inilah inti Tani Muda. Katering dan restoran memesan lebih dulu dan membayar uang muka yang ditahan Tani Muda. Petani mengambil pesanan sesuai luas lahannya, merawat dengan pengingat, mengirim panen dengan foto, dan dana cair setelah pembeli mengonfirmasi."

12. `pasar-sekitar` (12 dtk, laptop, 11-stok-peta-chat.mp4)
    Keterangan: "Stok siap jual, peta, dan chat" | "Pembeli menemukan petani terdekat dan menghubunginya langsung."

13. `belajar` (8 dtk, HP, 12-belajar.mp4)
    Keterangan: "Belajar per tahap" | "Modul video singkat, bisa disimpan untuk ditonton tanpa sinyal."

14. `pwa` (24 dtk, HP besar di tengah, 13-pasang-pwa.mp4 lalu 14-pengingat-push.mp4;
    di kiri muncul tiga poin bergantian dengan ikon SVG)
    - "Pasang di layar utama seperti aplikasi biasa, tanpa Play Store"
    - "Pengingat tugas lewat notifikasi, bahkan saat HP terkunci (pagi, sore, atau atur jam sendiri)"
    - "Tetap terbuka saat sinyal lemah"
    Keterangan: "Progressive Web App" | "Satu kode untuk HP dan laptop."
    Narasi: "Tani Muda adalah Progressive Web App. Petani cukup memasangnya ke layar utama, lalu menerima pengingat tugas lewat notifikasi, meski HP sedang terkunci."

15. `tampilan` (8 dtk, HP, 15-mode-gelap.mp4)
    Keterangan: "Nyaman dipakai" | "Mode terang dan gelap, navigasi bawah yang bisa diseret, desain responsif HP dan desktop."

16. `admin` (14 dtk, laptop, 16-admin.mp4 lalu HP kecil di pojok 17-akun-nonaktif.mp4)
    Keterangan: "Panel admin dan penyuluh" | "Verifikasi pembeli, penyelesaian sengketa, nonaktifkan akun dengan alasan dan pemulihan akun, serta permintaan resep untuk penyuluh."

17. `teknologi` (12 dtk, tampilan kisi kartu)
    Judul "Di balik layar". Kartu:
    - React + Vite + Tailwind CSS
    - Laravel 13 + MariaDB
    - PWA: Service Worker + Web Push (VAPID)
    - AI kompatibel OpenAI untuk deteksi foto dan asisten
    - Hosting: Vercel + VPS lewat Cloudflare Tunnel
    - Keamanan: OTP email, batas percobaan, dana ditahan sampai konfirmasi
    Narasi: "Dibangun dengan React dan Laravel, berjalan di Vercel dan VPS, dengan keamanan berlapis."

18. `penutup` (10 dtk, latar gelap)
    Logo, tagline, lalu tiga baris: "tani-muda.my.id" · "github.com/MuchhammadRevaldy/Tani-Muda" · "Tim: <NAMA TIM>".
    Narasi: "Tani Muda. Bertani itu bisa untung, asal direncanakan."

## Struktur berkas yang diharapkan
src/Root.tsx, src/DemoTaniMuda.tsx, src/naskah.ts, src/tema.ts (warna, huruf, ukuran),
src/komponen/{BingkaiHp,BingkaiLaptop,Sorotan,KeteranganBawah,KotakPengganti,Logo,IkonGaris,AngkaNaik}.tsx,
src/adegan/{Judul,AngkaBesar,KartuMasalah,Solusi,Demo,DemoTerbagi,AlurPesanan,Pwa,Teknologi,Penutup}.tsx.

## Selesai bila
- `npx remotion studio` menampilkan komposisi tanpa galat, termasuk saat folder public/rekaman kosong.
- `npx remotion render DemoTaniMuda out/demo-tani-muda.mp4 --codec h264 --crf 20` berhasil.
- Tidak ada teks yang terpotong di 1920x1080; teks keterangan minimal 30px.
- Tulis README singkat: cara menaruh rekaman, mengubah durasi di naskah.ts, dan merender.
````

---

## Setelah render

1. Tonton sekali penuh. Sesuaikan `durasiDetik` di `naskah.ts` bila klip rekaman lebih panjang atau lebih pendek dari adegannya.
2. Unggah `out/demo-tani-muda.mp4` ke Google Drive, atur akses ke **Siapa saja yang memiliki link: Viewer**, lalu buka link itu di jendela penyamaran untuk memastikan bisa diputar.
3. Masukkan link Drive, Github, dan `https://www.tani-muda.my.id` di website Techcomfest **sebelum 23.59 WIB**.

**Rencana cadangan bila Remotion macet lebih dari 1 jam:** gabungkan klip rekaman di CapCut atau Clipchamp dengan urutan dan teks keterangan yang sama dari naskah di atas. Isi lebih penting daripada efek.

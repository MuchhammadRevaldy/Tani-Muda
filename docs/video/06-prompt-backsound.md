# Prompt 5: Backsound video demo

## Siapkan musiknya dulu (pemilik produk)

Pilih **satu** lagu instrumental bebas royalti. Suasananya hangat, optimis, dan tidak ramai, misalnya akustik gitar, piano ringan, atau lo-fi pelan. Tempo sedang, sekitar 90–110 BPM, tanpa vokal. Panjangnya bebas, karena skrip akan mengulang atau memotongnya sesuai durasi video.

Sumber yang aman:

- **YouTube Studio → Audio Library:** pilih yang berlabel "You don't need to give attribution".
- **Pixabay Music** (pixabay.com/music): lisensinya bebas dipakai tanpa atribusi.

Simpan sebagai `docs/video/gambar/musik-sumber.mp3`, lalu catat judul, artis, dan sumbernya untuk kredit.

Kalau sampai waktunya mepet belum ada lagu, kosongkan saja. Prompt di bawah punya cadangan: musik dibuat dengan kode (sintesis), cara yang sama seperti teaser Oktober.

## Tempel ke Antigravity

````text
Tambahkan backsound ke video demo di docs/video/remotion/. Jangan mengubah visual, kamera, footage,
atau suara narasi; hanya lapisan audio musik.

## Sumber musik
- Bila ada docs/video/gambar/musik-sumber.mp3: pakai itu.
- Bila tidak ada: buat musik dengan kode memakai pendekatan video/scripts/buat-musik.mjs (sintesis
  tanpa sampel pihak ketiga; baca saja, salin ke docs/video/remotion/scripts/buat-musik.mjs lalu
  sesuaikan): progresi hangat (mis. G–D–Em–C), piano lembut + pad, tempo 96 BPM, panjang 330 detik,
  tanpa perkusi keras. Dengarkan potongan 20 dtk dan pastikan tidak sumbang atau berderak.

## Olah berkas (skrip docs/video/remotion/scripts/siapkan-musik.mjs, pakai ffmpeg)
1. Hitung durasi total video dari calculateMetadata (jumlah durasi adegan setelah mengikuti suara).
2. Bila lagu lebih pendek dari video: ulang dengan crossfade 3 dtk di titik akhir frasa (cari bagian
   paling sepi), jangan potong kasar. Bila lebih panjang: potong lalu fade out.
3. Normalkan kenyaringan musik ke -24 LUFS (loudnorm), high-pass 60 Hz, dan turunkan 3 dB di
   rentang 1–4 kHz (equalizer) supaya tidak bertabrakan dengan frekuensi suara narasi.
4. Simpan ke public/musik.mp3 (44,1 kHz, stereo, 192 kbps).

## Volume di Remotion (perbarui DemoTaniMuda.tsx, tetap pakai <Audio> yang sudah ada)
- Volume dihitung per frame dari rentang narasi tiap adegan (berkas public/suara/<id>):
  - saat narasi bicara: 0.07;
  - jeda tanpa narasi lebih dari 0,6 dtk: naik ke 0.18;
  - S01 sebelum narasi mulai dan S19 setelah narasi selesai: 0.28 (pembuka dan penutup lebih terasa).
- Perubahan volume selalu bertahap 0,35 dtk (interpolate), tidak pernah melompat.
- Fade in 1,5 dtk di awal video, fade out 3 dtk di akhir; frame terakhir volume 0.
- Narasi tetap volume 1 dan terdengar jelas di atas musik di semua adegan.

## Kredit
Bila memakai lagu dari luar, tambahkan baris kecil di penutup S19 di bawah identitas tim:
"Musik: <judul> – <artis> (<sumber>)", 22px, warna teks pendukung. Bila musik sintesis, tidak perlu.

## Periksa
- Render 3 cuplikan audio-video 10 dtk (S01 awal, S07 tengah, S19 akhir) dengan
  `npx remotion render DemoTaniMuda out/cek-musik-<n>.mp4 --frames=<awal>-<akhir>` dan pastikan
  narasi lebih keras dari musik, tidak ada klik/letupan di titik ulang, dan akhir video hening.
- Ukur kenyaringan campuran akhir dengan ffmpeg ebur128 pada video lengkap: target sekitar -16 LUFS
  terintegrasi, puncak di bawah -1 dBTP. Bila lebih keras, turunkan volume musik, bukan narasi.
- Render akhir: `npx remotion render DemoTaniMuda out/demo-tani-muda.mp4 --codec h264 --crf 20`.
- Commit di branch prod (tanpa out/, node_modules/, dan musik-sumber bila lisensinya tidak
  mengizinkan disebarkan ulang), lalu push. Laporkan sumber musik dan hasil pengukuran kenyaringan.
````

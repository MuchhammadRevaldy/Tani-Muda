# Prompt 3: Antigravity membuat voice over (ElevenLabs)

Dijalankan oleh teman yang punya akun ElevenLabs, sebelum Prompt 2 (Remotion). Ada dua cara.

## Cara A: lewat API, otomatis 19 file

Syarat: API key ElevenLabs. Ambil dari elevenlabs.io → Profile → API Keys.

**Jangan pernah menulis key ke berkas mana pun atau ke chat Antigravity.** Setel key hanya di terminal PowerShell sebelum menjalankan Antigravity:

```powershell
$env:ELEVENLABS_API_KEY = "tempel-key-di-sini"
```

Lalu tempel ke Antigravity:

````text
Buat 19 berkas voice over untuk video Tani Muda dari docs/video/03-naskah-elevenlabs.md.

- Tulis skrip Node `docs/video/suara/buat-suara.mjs` (tanpa dependensi tambahan, pakai fetch bawaan).
- Baca API key HANYA dari variabel lingkungan ELEVENLABS_API_KEY. Jangan menulis key ke berkas,
  log, atau output. Bila variabel kosong, berhenti dengan pesan jelas.
- Ambil teks narasi tiap adegan: baris yang diawali "> " di bawah judul "**S01 · ...**" sampai
  "**S19 · ...**". Buang tanda "> ". Jangan ikutkan judul atau catatan dalam kurung.
- Panggil POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128
  dengan header xi-api-key, body:
  { "text": ..., "model_id": "eleven_multilingual_v2", "language_code": "id",
    "voice_settings": { "stability": 0.5, "similarity_boost": 0.75, "style": 0.15,
                        "use_speaker_boost": true, "speed": 1.0 } }
  (bila API menolak language_code untuk model ini, hapus bidang itu).
- voice_id dari variabel ELEVENLABS_VOICE_ID. Bila kosong: panggil GET /v1/voices, tampilkan daftar
  nama dan id suara, lalu berhenti dan minta saya memilih. Jangan memilih sendiri.
- Simpan sebagai docs/video/suara/S01.mp3 … S19.mp3. Buat satu per satu dengan jeda 1 dtk, ulang
  sekali bila galat 429/5xx. Lewati berkas yang sudah ada kecuali dijalankan dengan --ulang.
- Selesai: tampilkan tabel id adegan, jumlah karakter, durasi (detik, dari ukuran berkas atau
  ffprobe), dan total durasi. Target total 4:40–5:10. Laporkan bila lebih dari 5:20.
- Jangan commit berkas suara maupun skrip yang berisi rahasia.
````

Untuk memilih suara, jalankan sekali tanpa `ELEVENLABS_VOICE_ID`. Pilih suara dari daftar yang muncul, lalu setel:

```powershell
$env:ELEVENLABS_VOICE_ID = "id-suara-pilihan"
```

Setelah itu jalankan lagi.

## Cara B: manual di situs ElevenLabs

1. Buka elevenlabs.io → Text to Speech, lalu pilih model **Eleven Multilingual v2**.
2. Tempel teks narasi satu adegan saja: baris setelah `>`, tanpa judul.
3. Generate, lalu unduh MP3 dan beri nama sesuai adegan (`S01.mp3` dan seterusnya).
4. Ulangi untuk 19 adegan. Simpan semuanya di `docs/video/suara/`.

## Pemeriksaan cepat

- Dengarkan S02, S06, dan S19. Ketiganya berisi angka dan singkatan, jadi pastikan lafalnya benar ("dua puluh satu koma sembilan puluh tiga persen", "O-T-P", "tani-muda titik my titik i-d").
- Kalau ada yang salah ucap, ubah ejaan di naskah, lalu buat ulang adegan itu saja (Cara A: hapus file adegan itu lalu jalankan lagi).

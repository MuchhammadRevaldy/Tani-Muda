# Video Demo Tani Muda (Remotion)

Proyek Remotion (`1920x1080`, `30 fps`) untuk video demo lomba **Tani Muda** — Techcomfest 2027 (Sub-Tema 2 *Economy & Digital Empowerment*, SDG 8), Tim **UntechUntechSawit**.

## Menjalankan Pratinjau & Merender

Jalankan dari folder `docs/video/remotion/`:

```bash
# Salin ulang aset terbaru dari docs/video/{footage,gambar,suara} dan frontend/public/logo
npm run salin-aset

# Buka Remotion Studio
npx remotion studio

# Render video MP4 akhir (H.264, CRF 20)
npx remotion render DemoTaniMuda out/demo-tani-muda.mp4 --codec h264 --crf 20
```

## Mengganti Footage, Gambar, atau Suara

1. **Footage aplikasi (`public/footage/`)**:
   - Taruh pasangan `<id>.mp4` dan berkas jejak `<id>.json` di `docs/video/footage/`, lalu jalankan `npm run salin-aset` (atau salin langsung ke `public/footage/`).
   - Bila ada berkas footage yang belum tersedia, adegan otomatis menampilkan komponen `KotakPengganti` tanpa membuat Studio gagal.
2. **Suara narasi (`public/suara/`)**:
   - Setiap adegan memakai `public/suara/S01.mp3` … `S19.mp3` (atau `.wav`).
   - Musik latar bersifat opsional: letakkan sebagai `public/musik.mp3` (volume otomatis `0.12` dan turun ke `0.05` saat narasi bicara).

## Mengubah Durasi Adegan

Semua definisi ke-19 adegan (`S01`–`S19`) berada di satu berkas `src/storyboard.ts`:

- **Mengikuti voice over (bawaan, `ikutiSuara: true`)**: durasi tiap adegan otomatis menyesuaikan panjang audio `public/suara/<id>.mp3`/`.wav` ditambah `bantalanSuara` di `src/storyboard.ts`.
- **Durasi minimal / tanpa suara**: bila berkas suara sebuah adegan tidak ada (atau `ikutiSuara` disetel `false` di `defaultProps` `src/Root.tsx`), Remotion memakai `durasiMinimal` pada `src/storyboard.ts`.

import { JenisIkon } from './komponen/IkonGaris';
import { Kotak } from './tema';

export interface FokusManualPersen {
  /** Waktu mulai fokus dalam detik relatif terhadap adegan/babak */
  t: number;
  selesai?: number;
  /** Koordinat persen (0..100) dari kontainer target */
  persen: { x: number; y: number; w: number; h: number };
  skala: number;
  label?: string;
}

export interface PotonganFootage {
  idFootage: string;
  mulaiDariDetik?: number;
  playbackRate?: number;
  /** Rentang waktu lokal di dalam adegan (detik) bila adegan memiliki beberapa babak/sub-potongan */
  tMulaiAdegan?: number;
  tAkhirAdegan?: number;
}

export interface DefinisiAdegan {
  id: string;
  kode: string;
  judul: string;
  keteranganBawah?: {
    judul: string;
    manfaat: string;
  };
  /** Durasi cadangan (detik) bila berkas suara public/suara/<id>.mp3/.wav tidak tersedia */
  durasiMinimal: number;
  /** Bantalan waktu setelah narasi selesai (termasuk ruang transisi 12 frame = 0,4 dtk) */
  bantalanSuara: number;
  transisiBerikutnya?: 'fade' | 'slide';
  tataLetak:
    | 'pembuka'
    | 'angka'
    | 'masalah'
    | 'solusi'
    | 'laptop-tunggal'
    | 'hp-tunggal'
    | 'masuk-otp-tiga-babak'
    | 'beranda-label'
    | 'pesan-sebelum-tanam'
    | 'pwa-tiga-babak'
    | 'admin-ganda'
    | 'teknologi'
    | 'penutup';
  aset: {
    potongan?: PotonganFootage[];
    gambar?: string[];
  };
  efekKamera: {
    ikutiJejak?: boolean;
    skalaMaks?: number;
    fokusManual?: FokusManualPersen[];
    sorotanAwal?: {
      tMulai: number;
      tSelesai: number;
      label: string;
      /** Kotak relatif pada layar perangkat (persen 0..100) */
      persenLayar: { x: number; y: number; w: number; h: number };
    };
  };
  kontenKhusus?: {
    kartuMasalah?: { ikon: JenisIkon; judul: string; kalimat: string; tMuncul: number }[];
    langkahSolusi?: { ikon: JenisIkon; nama: string }[];
    labelBeranda?: { nama: string; yPersenHp: number; tMuncul: number }[];
    langkahPesan?: string[];
    poinPwa?: string[];
    kartuTeknologi?: { ikon: JenisIkon; judul: string; rincian: string }[];
  };
}

export const NAMA_TIM = 'UntechUntechSawit';

export const STORYBOARD: DefinisiAdegan[] = [
  {
    id: 'S01',
    kode: 'pembuka',
    judul: 'Pembuka Tani Muda',
    durasiMinimal: 8,
    bantalanSuara: 1.4,
    transisiBerikutnya: 'fade',
    tataLetak: 'pembuka',
    aset: {},
    efekKamera: {},
  },
  {
    id: 'S02',
    kode: 'angka',
    judul: '21,93% Petani Muda',
    durasiMinimal: 12,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'fade',
    tataLetak: 'angka',
    aset: {},
    efekKamera: {},
  },
  {
    id: 'S03',
    kode: 'masalah',
    judul: 'Empat Ketidakpastian Petani Muda',
    durasiMinimal: 16,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'masalah',
    aset: {},
    efekKamera: {},
    kontenKhusus: {
      kartuMasalah: [
        {
          ikon: 'buku',
          judul: 'Pengetahuan terbatas',
          kalimat: 'Pemula menanam dengan coba-coba tanpa panduan terukur.',
          tMuncul: 3.4,
        },
        {
          ikon: 'kalkulator',
          judul: 'Modal tidak terukur',
          kalimat: 'Kebutuhan benih, pupuk, dan titik impas belum dihitung di awal.',
          tMuncul: 5.1,
        },
        {
          ikon: 'jam',
          judul: 'Jadwal perawatan terlupa',
          kalimat: 'Waktu siram, pupuk, dan cek nutrisi mudah terlewat.',
          tMuncul: 6.9,
        },
        {
          ikon: 'pasar',
          judul: 'Pasar tidak pasti',
          kalimat: 'Harga jual saat panen tidak menentu dan bergantung tengkulak.',
          tMuncul: 9.2,
        },
      ],
    },
  },
  {
    id: 'S04',
    kode: 'solusi',
    judul: 'Satu Siklus Terencana',
    durasiMinimal: 14,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'fade',
    tataLetak: 'solusi',
    aset: {},
    efekKamera: {},
    kontenKhusus: {
      langkahSolusi: [
        { ikon: 'buku', nama: 'Belajar' },
        { ikon: 'kalkulator', nama: 'Hitung' },
        { ikon: 'tetes', nama: 'Rawat' },
        { ikon: 'keranjang', nama: 'Jual' },
      ],
    },
  },
  {
    id: 'S05',
    kode: 'landing',
    judul: 'Halaman Depan Tani Muda',
    keteranganBawah: {
      judul: 'Halaman depan',
      manfaat: 'Contoh perhitungan dihitung dari resep yang sama dengan kalkulator.',
    },
    durasiMinimal: 12,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'laptop-tunggal',
    aset: {
      potongan: [{ idFootage: 'landing', mulaiDariDetik: 0 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.9,
    },
  },
  {
    id: 'S06',
    kode: 'masuk-otp',
    judul: 'Daftar Akun & Kode OTP Email',
    keteranganBawah: {
      judul: 'Masuk aman',
      manfaat: 'Username atau email dan sandi, lalu kode OTP lewat email.',
    },
    durasiMinimal: 26,
    bantalanSuara: 1.1,
    transisiBerikutnya: 'slide',
    tataLetak: 'masuk-otp-tiga-babak',
    aset: {
      potongan: [
        { idFootage: 'daftar-otp', mulaiDariDetik: 0.4, playbackRate: 1.4, tMulaiAdegan: 0, tAkhirAdegan: 3.6 },
        { idFootage: 'daftar-otp', mulaiDariDetik: 18.9, playbackRate: 1.35, tMulaiAdegan: 10.6, tAkhirAdegan: 15.8 },
        { idFootage: 'daftar-otp', mulaiDariDetik: 38.85, playbackRate: 1.15, tMulaiAdegan: 15.8 },
      ],
      gambar: ['email-otp.png'],
    },
    efekKamera: {
      ikutiJejak: true,
      fokusManual: [
        { t: 4.5, selesai: 6.0, persen: { x: 8, y: 12.5, w: 84, h: 5 }, skala: 1.95, label: 'Judul email OTP' },
        { t: 6.6, selesai: 9.8, persen: { x: 5, y: 43.5, w: 45, h: 6 }, skala: 2.15, label: 'Kode dikirim ke email' },
      ],
    },
  },
  {
    id: 'S07',
    kode: 'hitung',
    judul: 'Hitung Modal & Titik Impas',
    keteranganBawah: {
      judul: 'Hitung modal dan titik impas',
      manfaat: 'Sebelum menanam, petani tahu modal dan panen minimal agar tidak rugi.',
    },
    durasiMinimal: 26,
    bantalanSuara: 1.1,
    transisiBerikutnya: 'fade',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [{ idFootage: 'hitung-modal', mulaiDariDetik: 2.8, playbackRate: 1.4 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 2.0,
    },
  },
  {
    id: 'S08',
    kode: 'beranda',
    judul: 'Beranda Harian Petani',
    keteranganBawah: {
      judul: 'Tahu hari ini harus apa',
      manfaat: 'Jadwal tugas dibuat otomatis dari resep tanam.',
    },
    durasiMinimal: 16,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'beranda-label',
    aset: {
      potongan: [{ idFootage: 'beranda', mulaiDariDetik: 0 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.65,
    },
    kontenKhusus: {
      labelBeranda: [
        { nama: 'Umur tanam', yPersenHp: 58, tMuncul: 1.4 },
        { nama: 'Tugas hari ini', yPersenHp: 74, tMuncul: 3.1 },
        { nama: 'Cuaca desa', yPersenHp: 30, tMuncul: 4.9 },
        { nama: 'Harga pasar', yPersenHp: 42, tMuncul: 6.8 },
      ],
    },
  },
  {
    id: 'S09',
    kode: 'ukur',
    judul: 'Ukur pH dan PPM Nutrisi',
    keteranganBawah: {
      judul: 'Angka ukur jadi saran',
      manfaat: 'pH dan PPM langsung diterjemahkan menjadi tindakan.',
    },
    durasiMinimal: 12,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [{ idFootage: 'ukur-ph', mulaiDariDetik: 2.5, playbackRate: 1.25 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 2.1,
    },
  },
  {
    id: 'S10',
    kode: 'deteksi',
    judul: 'Deteksi Dugaan Penyakit AI',
    keteranganBawah: {
      judul: 'Deteksi dugaan penyakit',
      manfaat: 'Foto daun dianalisis AI, disertai langkah penanganan yang aman.',
    },
    durasiMinimal: 14,
    bantalanSuara: 1.1,
    transisiBerikutnya: 'fade',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [{ idFootage: 'deteksi', mulaiDariDetik: 0.4, playbackRate: 1.0 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.9,
    },
  },
  {
    id: 'S11',
    kode: 'asisten',
    judul: 'Asisten Tanya Tani Muda',
    keteranganBawah: {
      judul: 'Tanya Tani Muda',
      manfaat: 'Asisten budidaya dengan pagar keamanan: tanpa dosis pestisida dan merek.',
    },
    durasiMinimal: 12,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [
        { idFootage: 'asisten', mulaiDariDetik: 0.4, playbackRate: 1.1, tMulaiAdegan: 0, tAkhirAdegan: 3.3 },
        { idFootage: 'asisten', mulaiDariDetik: 7.9, playbackRate: 1.15, tMulaiAdegan: 3.3 },
      ],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 2.0,
      sorotanAwal: {
        tMulai: 1.5,
        tSelesai: 3.2,
        label: 'Online',
        persenLayar: { x: 15, y: 6.8, w: 22, h: 3.4 },
      },
    },
  },
  {
    id: 'S12',
    kode: 'pesan-sebelum-tanam',
    judul: 'Pesan Sebelum Tanam',
    keteranganBawah: {
      judul: 'Pesan Sebelum Tanam',
      manfaat: 'Pembeli pasti dulu, baru menanam.',
    },
    durasiMinimal: 36,
    bantalanSuara: 1.2,
    transisiBerikutnya: 'fade',
    tataLetak: 'pesan-sebelum-tanam',
    aset: {
      potongan: [
        { idFootage: 'pembeli-pesan', mulaiDariDetik: 3.4, playbackRate: 1.4, tMulaiAdegan: 0, tAkhirAdegan: 11.2 },
        { idFootage: 'petani-ambil', mulaiDariDetik: 4.8, playbackRate: 1.4, tMulaiAdegan: 11.2, tAkhirAdegan: 17.0 },
        { idFootage: 'kiriman-cair', mulaiDariDetik: 1.8, playbackRate: 1.25, tMulaiAdegan: 17.0 },
      ],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.65,
    },
    kontenKhusus: {
      langkahPesan: [
        'Pembeli memesan',
        'Uang muka 20% ditahan',
        'Petani mengambil sesuai lahan',
        'Panen dikirim dengan foto',
        'Dana cair',
      ],
    },
  },
  {
    id: 'S13',
    kode: 'pasar',
    judul: 'Stok, Peta, dan Chat',
    keteranganBawah: {
      judul: 'Stok, peta, dan chat',
      manfaat: 'Pembeli menemukan petani terdekat dan menghubunginya langsung.',
    },
    durasiMinimal: 14,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'laptop-tunggal',
    aset: {
      potongan: [
        { idFootage: 'stok-peta-chat', mulaiDariDetik: 1.3, playbackRate: 1.4, tMulaiAdegan: 0, tAkhirAdegan: 4.4 },
        { idFootage: 'stok-peta-chat', mulaiDariDetik: 9.4, playbackRate: 1.4, tMulaiAdegan: 4.4 },
      ],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 2.0,
    },
  },
  {
    id: 'S14',
    kode: 'belajar',
    judul: 'Modul Belajar per Tahap',
    keteranganBawah: {
      judul: 'Belajar per tahap',
      manfaat: 'Modul video singkat, bisa disimpan untuk ditonton tanpa sinyal.',
    },
    durasiMinimal: 10,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'fade',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [{ idFootage: 'belajar', mulaiDariDetik: 0.3, playbackRate: 1.15 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.85,
    },
  },
  {
    id: 'S15',
    kode: 'pwa',
    judul: 'Progressive Web App & Pengingat',
    keteranganBawah: {
      judul: 'Progressive Web App',
      manfaat: 'Satu kode untuk HP dan laptop, tanpa unduh dari Play Store.',
    },
    durasiMinimal: 28,
    bantalanSuara: 1.6,
    transisiBerikutnya: 'slide',
    tataLetak: 'pwa-tiga-babak',
    aset: {
      potongan: [
        { idFootage: 'pengingat', mulaiDariDetik: 6.4, playbackRate: 1.4, tMulaiAdegan: 9.6, tAkhirAdegan: 14.0 },
      ],
      gambar: ['pintasan-pwa.png'],
    },
    efekKamera: {
      ikutiJejak: true,
    },
    kontenKhusus: {
      poinPwa: [
        'Terpasang di layar utama seperti aplikasi, dengan pintasan langsung',
        'Atur pengingat pagi, sore, atau jam sendiri',
        'Notifikasi muncul walau HP terkunci',
      ],
    },
  },
  {
    id: 'S16',
    kode: 'tampilan',
    judul: 'Mode Gelap & Navigasi Geser',
    keteranganBawah: {
      judul: 'Nyaman dipakai',
      manfaat: 'Mode terang dan gelap, navigasi yang bisa diseret, responsif.',
    },
    durasiMinimal: 10,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'fade',
    tataLetak: 'hp-tunggal',
    aset: {
      potongan: [{ idFootage: 'tema-navbar', mulaiDariDetik: 4.3, playbackRate: 1.3 }],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.85,
    },
  },
  {
    id: 'S17',
    kode: 'admin',
    judul: 'Panel Admin & Penyuluh',
    keteranganBawah: {
      judul: 'Panel admin dan penyuluh',
      manfaat: 'Verifikasi pembeli, sengketa, pemulihan akun, dan permintaan resep.',
    },
    durasiMinimal: 16,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'slide',
    tataLetak: 'admin-ganda',
    aset: {
      potongan: [
        { idFootage: 'admin', mulaiDariDetik: 0, playbackRate: 1.2 },
        { idFootage: 'akun-nonaktif', mulaiDariDetik: 0.6, playbackRate: 1.0, tMulaiAdegan: 4.8 },
      ],
    },
    efekKamera: {
      ikutiJejak: true,
      skalaMaks: 1.65,
    },
  },
  {
    id: 'S18',
    kode: 'teknologi',
    judul: 'Arsitektur & Keamanan',
    durasiMinimal: 12,
    bantalanSuara: 1.0,
    transisiBerikutnya: 'fade',
    tataLetak: 'teknologi',
    aset: {},
    efekKamera: {},
    kontenKhusus: {
      kartuTeknologi: [
        {
          ikon: 'kode',
          judul: 'React + Vite + Tailwind CSS',
          rincian: 'Antarmuka responsif cepat dengan token sistem desain konsisten.',
        },
        {
          ikon: 'server',
          judul: 'Laravel 13 + MariaDB',
          rincian: 'API terstruktur dengan validasi kebijakan akses per peran pengguna.',
        },
        {
          ikon: 'pwa',
          judul: 'PWA: Service Worker + Web Push',
          rincian: 'Dapat dipasang di layar utama, hemat kuota, dan pengingat latar belakang.',
        },
        {
          ikon: 'ai',
          judul: 'AI kompatibel OpenAI',
          rincian: 'Analisis gejala daun dan asisten budidaya berpagar keamanan.',
        },
        {
          ikon: 'awan',
          judul: 'Vercel + VPS lewat Cloudflare Tunnel',
          rincian: 'Pengiriman frontend global terhubung aman ke server aplikasi.',
        },
        {
          ikon: 'perisai',
          judul: 'Keamanan berlapis',
          rincian: 'OTP email, batas percobaan masuk, dan dana ditahan sampai konfirmasi.',
        },
      ],
    },
  },
  {
    id: 'S19',
    kode: 'penutup',
    judul: 'Penutup',
    durasiMinimal: 10,
    bantalanSuara: 2.2,
    tataLetak: 'penutup',
    aset: {},
    efekKamera: {},
  },
];

export function persenKeKotakLayar(
  layar: Kotak,
  persen: { x: number; y: number; w: number; h: number },
): Kotak {
  return {
    x: layar.x + (persen.x / 100) * layar.w,
    y: layar.y + (persen.y / 100) * layar.h,
    w: (persen.w / 100) * layar.w,
    h: (persen.h / 100) * layar.h,
  };
}

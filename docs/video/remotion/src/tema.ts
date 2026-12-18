import { loadFont } from '@remotion/google-fonts/Outfit';

export const { fontFamily: HURUF_OUTFIT } = loadFont('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const WARNA = {
  limau: '#86C232',
  hijauGelap: '#1F2A12',
  oranye: '#F27F3D',
  teks: '#2E3547',
  latarTerang: '#F4F7EF',
  latarGelap: '#111720',
  kartuGelap: '#1A2230',
  teksPendukung: '#6B7280',
  putih: '#FFFFFF',
  bezel: '#0B0F14',
  kartuNotif: '#2A303B',
} as const;

export const FPS = 30;
export const LEBAR_VIDEO = 1920;
export const TINGGI_VIDEO = 1080;
export const DURASI_TRANSISI_FRAME = 12;

export interface Kotak {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PeristiwaJejak {
  t: number;
  selesai?: number;
  aksi: 'ketuk' | 'klik' | 'ketik' | 'gulir' | 'tampil' | 'tunggu';
  label: string;
  kotak: Kotak;
}

export interface DataJejakFootage {
  id: string;
  jenis: 'hp' | 'desktop';
  viewport: { w: number; h: number };
  video: { w: number; h: number };
  durasi: number;
  peristiwa: PeristiwaJejak[];
}

export interface TitikFokus {
  t: number;
  selesai?: number;
  kotak: Kotak;
  skala: number;
  label?: string;
}

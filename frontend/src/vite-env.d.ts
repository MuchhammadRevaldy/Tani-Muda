/// <reference types="vite/client" />

/** Variabel lingkungan publik frontend (.env.example). Tidak ada rahasia di sini (D-19). */
interface ImportMetaEnv {
  readonly VITE_SUMBER_DATA?: 'tiruan' | 'http';
  /** Jembatan AI situs demo (/api/deteksi, /api/chat); 'mati' untuk mematikan. */
  readonly VITE_JEMBATAN_AI?: 'nyala' | 'mati' | '';
  readonly VITE_VAPID_PUBLIC_KEY?: string;
  readonly VITE_TAMPILKAN_RESEP_CONTOH?: string;
  /** Sakelar animasi D-61: `mati` mematikan semua animasi ([AG-23]). */
  readonly VITE_ANIMASI?: 'nyala' | 'mati' | '';
  /** Kapsul penafian (CONTOH, Draf, Mode uji coba, Foto contoh) [AG-50]. */
  readonly VITE_LABEL_PENAFIAN?: 'nyala' | 'mati' | '';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

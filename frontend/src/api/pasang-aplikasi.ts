/**
 * Pasang Tani Muda sebagai aplikasi (PWA). Peramban Chromium (Android, Chrome, Edge) mengirim
 * `beforeinstallprompt` sekali, sering sebelum React selesai dimuat, jadi peristiwanya ditangkap
 * saat modul ini diimpor (main.tsx) lalu dipakai tombol "Pasang aplikasi". Safari iPhone tidak punya
 * peristiwa itu: tombol menampilkan petunjuk "Bagikan → Tambah ke Layar Utama".
 */
import { useSyncExternalStore } from 'react';

interface PeristiwaPasang extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type KeadaanPasang = 'terpasang' | 'bisa' | 'ios' | 'tidak';

let tertunda: PeristiwaPasang | null = null;
let sudahDipasang = false;
const pendengar = new Set<() => void>();
const beri = () => pendengar.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    tertunda = e as PeristiwaPasang;
    beri();
  });
  window.addEventListener('appinstalled', () => {
    tertunda = null;
    sudahDipasang = true;
    beri();
  });
}

function bacaKeadaan(): KeadaanPasang {
  if (typeof window === 'undefined') return 'tidak';
  const mandiri =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (sudahDipasang || mandiri) return 'terpasang';
  if (tertunda) return 'bisa';
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return 'ios';
  return 'tidak';
}

export function useKeadaanPasang(): KeadaanPasang {
  return useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    bacaKeadaan,
    () => 'tidak',
  );
}

/** Tampilkan dialog pasang bawaan peramban; true bila pengguna menyetujui. */
export async function pasangAplikasi(): Promise<boolean> {
  const e = tertunda;
  if (!e) return false;
  await e.prompt();
  const { outcome } = await e.userChoice;
  tertunda = null;
  beri();
  return outcome === 'accepted';
}

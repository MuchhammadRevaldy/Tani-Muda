/**
 * Tema tampilan: terang, gelap, atau ikuti pengaturan HP. Pilihan disimpan di perangkat ini
 * (localStorage `tani-muda:tema`); `data-tema` di <html> memilih variabel warna dari
 * tailwind.config.ts. Skrip kecil di index.html memasang tema sebelum halaman tergambar, modul ini
 * menjaganya tetap sinkron saat pengguna mengganti tema atau pengaturan HP berubah.
 */
import { useSyncExternalStore } from 'react';

export type PilihanTema = 'terang' | 'gelap' | 'sistem';
export type TemaAktif = 'terang' | 'gelap';

export const KUNCI_TEMA = 'tani-muda:tema';
/** Kelas token untuk warna bilah status PWA: limau di tema terang, permukaan kartu di tema gelap. */
const KELAS_BILAH: Record<TemaAktif, string> = { terang: 'bg-limau', gelap: 'bg-putih' };

/** Warna dari token desain (bukan hex di kode): baca latar elemen sementara berkelas token. */
function warnaToken(kelas: string): string | null {
  if (!document.body) return null;
  const el = document.createElement('span');
  el.className = kelas;
  el.hidden = true;
  document.body.appendChild(el);
  const w = getComputedStyle(el).backgroundColor;
  el.remove();
  return w || null;
}

const pendengar = new Set<() => void>();

export function bacaPilihanTema(): PilihanTema {
  try {
    const v = localStorage.getItem(KUNCI_TEMA);
    return v === 'terang' || v === 'gelap' ? v : 'sistem';
  } catch {
    return 'sistem';
  }
}

function sistemGelap(): boolean {
  return (
    typeof globalThis.matchMedia === 'function' &&
    globalThis.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function temaAktif(pilihan: PilihanTema = bacaPilihanTema()): TemaAktif {
  if (pilihan === 'sistem') return sistemGelap() ? 'gelap' : 'terang';
  return pilihan;
}

/** Pasang tema ke <html> dan bilah status PWA. */
export function terapkanTema(pilihan: PilihanTema = bacaPilihanTema()): void {
  if (typeof document === 'undefined') return;
  const aktif = temaAktif(pilihan);
  document.documentElement.dataset.tema = aktif;
  const bilah = warnaToken(KELAS_BILAH[aktif]);
  if (bilah) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bilah);
}

export function simpanPilihanTema(pilihan: PilihanTema): void {
  try {
    if (pilihan === 'sistem') localStorage.removeItem(KUNCI_TEMA);
    else localStorage.setItem(KUNCI_TEMA, pilihan);
  } catch {
    // Penyimpanan diblokir (mode privat): tema tetap berlaku sampai halaman dimuat ulang.
  }
  terapkanTema(pilihan);
  pendengar.forEach((f) => f());
}

/** Ikuti perubahan tema HP selama pilihan = "sistem". Dipanggil sekali dari main.tsx. */
export function pantauTemaSistem(): void {
  terapkanTema();
  if (typeof globalThis.matchMedia !== 'function') return;
  globalThis.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (bacaPilihanTema() === 'sistem') {
      terapkanTema('sistem');
      pendengar.forEach((f) => f());
    }
  });
}

/** Pilihan tema saat ini dan pengubahnya, untuk kartu Tampilan di pengaturan. */
export function usePilihanTema(): [PilihanTema, (p: PilihanTema) => void] {
  const pilihan = useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    bacaPilihanTema,
    () => 'sistem' as const,
  );
  return [pilihan, simpanPilihanTema];
}

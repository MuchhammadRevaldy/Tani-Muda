/**
 * Penanda "ada pembaruan baru" untuk tombol Kabar: id pembaruan terbaru yang sudah dilihat disimpan
 * di perangkat ini (localStorage). Membuka halaman Kabar menandai semuanya sudah dilihat.
 */
import { useSyncExternalStore } from 'react';
import { PEMBARUAN } from '../teks/kabar';

const KUNCI = 'tani-muda:kabar-dilihat';
const pendengar = new Set<() => void>();

function bacaDilihat(): string {
  try {
    return localStorage.getItem(KUNCI) ?? '';
  } catch {
    return '';
  }
}

export const idPembaruanTerbaru = (): string => PEMBARUAN[0]?.id ?? '';

/** Ada pembaruan yang belum dilihat di perangkat ini. */
export function useAdaKabarBaru(): boolean {
  const dilihat = useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    bacaDilihat,
    () => '',
  );
  return dilihat < idPembaruanTerbaru();
}

/** Id pembaruan yang lebih baru dari yang terakhir dilihat (untuk label "Baru"). */
export function pembaruanBelumDilihat(): Set<string> {
  const dilihat = bacaDilihat();
  return new Set(PEMBARUAN.filter((x) => x.id > dilihat).map((x) => x.id));
}

export function tandaiKabarDilihat(): void {
  try {
    localStorage.setItem(KUNCI, idPembaruanTerbaru());
  } catch {
    // Penyimpanan diblokir: titik "baru" tetap tampil, tidak mengganggu.
  }
  pendengar.forEach((f) => f());
}

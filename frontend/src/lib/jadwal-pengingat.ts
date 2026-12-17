/**
 * Aturan jam pengingat yang diatur sendiri. Kembaran backend/app/Domain/Pengingat/JadwalPengingat.php
 * (kasus uji sama): jam pagi 04:00–11:00, jam sore 12:00–21:00, dan kapan pengingat buatan petani
 * jatuh (sekali, harian, mingguan).
 */
import type { TanggalISO } from './format';
import { selisihHari } from './tanggal';

export const BATAS_PAGI = { min: '04:00', maks: '11:00' } as const;
export const BATAS_SORE = { min: '12:00', maks: '21:00' } as const;

export function jamSah(jam: unknown): jam is string {
  return typeof jam === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(jam);
}

export const jamPagiSah = (jam: unknown): boolean =>
  jamSah(jam) && jam >= BATAS_PAGI.min && jam <= BATAS_PAGI.maks;

export const jamSoreSah = (jam: unknown): boolean =>
  jamSah(jam) && jam >= BATAS_SORE.min && jam <= BATAS_SORE.maks;

/** "06:30" → "06.30" (gaya penulisan jam di Tani Muda). */
export const tampilJam = (jam: string): string => jam.replace(':', '.');

export function jatuhPada(
  ulang: 'sekali' | 'harian' | 'mingguan',
  tanggal: TanggalISO,
  hariIni: TanggalISO,
): boolean {
  const d = selisihHari(tanggal, hariIni);
  if (ulang === 'sekali') return d === 0;
  if (ulang === 'harian') return d >= 0;
  return d >= 0 && d % 7 === 0;
}

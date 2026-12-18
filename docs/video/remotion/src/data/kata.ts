import data from './kata-suara.json';
import { FPS } from '../tema';

/** Waktu kata suara per adegan (detik dari awal berkas suara), dibuat scripts/kata-suara.mjs. */
export interface KataSuara {
  teks: string;
  mulai: number;
  selesai: number;
}

export const KATA_SUARA = data as Record<string, KataSuara[]>;

/** Suara adegan mulai diputar 6 frame setelah adegan mulai (lihat DemoTaniMuda). */
export const TUNDA_SUARA_FRAME = 6;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Frame (relatif awal adegan) saat `kata` diucapkan. `kata` boleh frasa beberapa kata
 * ("titik impas"); yang dicocokkan adalah awal frasa. `ke` memilih kemunculan ke-n (mulai 1).
 * Bila tidak ditemukan, mengembalikan `cadangan` detik.
 */
export function frameKata(adegan: string, kata: string, ke = 1, cadangan = 1): number {
  return TUNDA_SUARA_FRAME + Math.round(detikKata(adegan, kata, ke, cadangan) * FPS);
}

export function detikKata(adegan: string, kata: string, ke = 1, cadangan = 1): number {
  const daftar = KATA_SUARA[adegan] ?? [];
  const cari = kata.split(/\s+/).map(norm).filter(Boolean);
  let temu = 0;
  for (let i = 0; i + cari.length <= daftar.length; i++) {
    const cocok = cari.every((c, n) => {
      const w = norm(daftar[i + n].teks);
      // awalan cukup supaya "pengingat" cocok dengan "pengingat." dan "jual" dengan "jual."
      return n === cari.length - 1 ? w.startsWith(c) : w === c;
    });
    if (cocok && ++temu === ke) return daftar[i].mulai;
  }
  return cadangan;
}

/** Frasa narasi untuk subtitel: dipisah di titik, koma panjang, tanda tanya, atau titik dua. */
export interface FrasaSuara {
  teks: string;
  mulaiFrame: number;
  selesaiFrame: number;
}

export function frasaAdegan(adegan: string, maksKata = 9): FrasaSuara[] {
  const daftar = KATA_SUARA[adegan] ?? [];
  const hasil: FrasaSuara[] = [];
  let kumpul: KataSuara[] = [];
  const tutup = () => {
    if (!kumpul.length) return;
    hasil.push({
      teks: kumpul.map((k) => k.teks).join(' '),
      mulaiFrame: TUNDA_SUARA_FRAME + Math.round(kumpul[0].mulai * FPS),
      selesaiFrame: TUNDA_SUARA_FRAME + Math.round(kumpul[kumpul.length - 1].selesai * FPS),
    });
    kumpul = [];
  };
  for (const k of daftar) {
    kumpul.push(k);
    const akhirKalimat = /[.?!:]$/.test(k.teks);
    const koma = /,$/.test(k.teks) && kumpul.length >= 4;
    if (akhirKalimat || koma || kumpul.length >= maksKata) tutup();
  }
  tutup();
  return hasil;
}

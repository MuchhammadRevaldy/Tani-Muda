/**
 * Jembatan AI untuk situs demo (Vercel): klien tiruan memanggil fungsi server /api/deteksi dan
 * /api/chat yang meneruskan ke penyedia AI. Hanya aktif di situs yang dibuka dari luar komputer
 * sendiri, dan bisa dipaksa dengan VITE_JEMBATAN_AI=nyala atau dimatikan dengan =mati. Bila jembatan tidak ada (preview
 * lokal) atau gagal, hasilnya null dan klien tiruan memakai jawaban contoh. Batas harian tercapai
 * diteruskan sebagai galat BATAS_AI_TERCAPAI supaya petani tahu alasannya.
 */
import { teksUntukGalat } from '../../teks/galat-api';
import { GalatApi } from '../galat';
import type { HasilDeteksi } from '../tipe';

/**
 * Aktif bila halaman dibuka dari alamat selain komputer sendiri (situs Vercel). Tidak bergantung
 * pada tanda build produksi, karena build Vercel sempat membuang kode ini saat memakai tanda itu.
 * Tes dan preview lokal (localhost, atau tanpa `location`) tidak memanggil jaringan.
 */
function aktif(): boolean {
  const sakelar = import.meta.env.VITE_JEMBATAN_AI;
  if (sakelar === 'mati') return false;
  if (sakelar === 'nyala') return true;
  if (typeof location === 'undefined') return false;
  return !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
}

async function kirim<T>(alamat: string, isi: unknown): Promise<T | null> {
  if (!aktif()) return null;
  let r: Response;
  try {
    r = await fetch(alamat, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(isi),
    });
  } catch {
    return null;
  }
  if (r.status === 429) {
    throw new GalatApi('BATAS_AI_TERCAPAI', teksUntukGalat('BATAS_AI_TERCAPAI'));
  }
  if (!r.ok) return null;
  try {
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

export const deteksiLewatJembatan = (foto_base64: string, catatan?: string) =>
  kirim<{ hasil: HasilDeteksi; model: string }>('/api/deteksi', { foto_base64, catatan });

export const tanyaLewatJembatan = (pesan: string) =>
  kirim<{ jawaban: string; model: string }>('/api/chat', { pesan });

/** GET /api/chat: true bila kunci AI situs demo terpasang. Preview lokal dan tes selalu false. */
export async function statusJembatanChat(): Promise<boolean> {
  if (!aktif()) return false;
  try {
    const r = await fetch('/api/chat', { method: 'GET' });
    if (!r.ok) return false;
    return ((await r.json()) as { terhubung?: unknown }).terhubung === true;
  } catch {
    return false;
  }
}

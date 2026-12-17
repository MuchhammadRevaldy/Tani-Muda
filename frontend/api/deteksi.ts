/**
 * POST /api/deteksi (jembatan AI situs demo): { foto_base64, catatan? } → { hasil, model }.
 * Prompt dan pagar sama dengan backend (DeteksiController, PemeriksaPagarAI).
 */
import {
  LANGKAH_AMAN,
  MAKS_FOTO,
  alamatIp,
  ambilJatah,
  asalSah,
  galat,
  json,
  konfigurasi,
  memuatDosis,
  panggilAi,
} from './_ai.js';

const SISTEM =
  'Kamu adalah asisten pintar proteksi tanaman pertanian. Analisis gejala pada foto. Berikan respons JSON dengan skema: {"dugaan":[{"nama":"...","keyakinan":"rendah|sedang|tinggi","alasan":"..."}],"gejala_terlihat":["..."],"langkah_aman":["..."],"perlu_penyuluh":true|false,"catatan":"..."}. Jawab dalam Bahasa Indonesia. Dilarang menyebut dosis angka dan dilarang menyebut merek dagang obat/pestisida.';

const KEYAKINAN = ['rendah', 'sedang', 'tinggi'] as const;
const daftarTeks = (x: unknown) =>
  Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string').slice(0, 8) : [];

function rapikan(isi: string) {
  let data: Record<string, unknown> | null = null;
  const m = isi.match(/\{[\s\S]*\}/);
  if (m) {
    try {
      data = JSON.parse(m[0]) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }
  if (!data) {
    return {
      dugaan: [
        { nama: 'Pemeriksaan visual tanaman', keyakinan: 'sedang', alasan: isi.slice(0, 400) },
      ],
      gejala_terlihat: [],
      langkah_aman: LANGKAH_AMAN,
      perlu_penyuluh: true,
      catatan: 'Hasil observasi visual otomatis. Konsultasikan ke penyuluh.',
    };
  }
  const dugaan = (Array.isArray(data.dugaan) ? data.dugaan : [])
    .filter((d): d is Record<string, unknown> => !!d && typeof d === 'object')
    .slice(0, 3)
    .map((d) => ({
      nama: String(d.nama ?? 'Dugaan'),
      keyakinan: KEYAKINAN.includes(d.keyakinan as never)
        ? (d.keyakinan as (typeof KEYAKINAN)[number])
        : 'sedang',
      alasan: String(d.alasan ?? ''),
    }));
  const hasil = {
    dugaan: dugaan.length
      ? dugaan
      : [{ nama: 'Pemeriksaan visual tanaman', keyakinan: 'rendah', alasan: '' }],
    gejala_terlihat: daftarTeks(data.gejala_terlihat),
    langkah_aman: daftarTeks(data.langkah_aman),
    perlu_penyuluh: data.perlu_penyuluh !== false,
    catatan: typeof data.catatan === 'string' ? data.catatan : null,
  };
  if (memuatDosis(JSON.stringify(hasil))) {
    hasil.langkah_aman = LANGKAH_AMAN;
    hasil.perlu_penyuluh = true;
  }
  return hasil;
}

export async function POST(req: Request): Promise<Response> {
  if (!asalSah(req)) return galat('TIDAK_DIIZINKAN', 403);
  const k = konfigurasi('gambar');
  if (!k) return galat('AI_TIDAK_TERSEDIA', 503);

  let masukan: { foto_base64?: unknown; catatan?: unknown };
  try {
    masukan = (await req.json()) as typeof masukan;
  } catch {
    return galat('VALIDASI', 422);
  }
  const foto = masukan.foto_base64;
  if (
    typeof foto !== 'string' ||
    !/^data:image\/(jpeg|png|webp);base64,/.test(foto) ||
    foto.length > MAKS_FOTO
  ) {
    return galat('VALIDASI', 422);
  }
  if (!ambilJatah('deteksi', alamatIp(req))) return galat('BATAS_AI_TERCAPAI', 429);

  let petunjuk =
    'Analisis gejala kesehatan tanaman pada foto ini dan berikan output dalam format JSON.';
  if (typeof masukan.catatan === 'string' && masukan.catatan.trim()) {
    petunjuk += ` Catatan gejala dari petani: ${masukan.catatan.trim().slice(0, 500)}`;
  }

  const isi = await panggilAi(k, [
    { role: 'system', content: SISTEM },
    {
      role: 'user',
      content: [
        { type: 'text', text: petunjuk },
        { type: 'image_url', image_url: { url: foto } },
      ],
    },
  ]);
  if (!isi) return galat('AI_TIDAK_TERSEDIA', 502);
  return json({ hasil: rapikan(isi), model: k.model });
}

/**
 * POST /api/chat (jembatan AI situs demo): { pesan } → { jawaban, model }. Situs demo tidak punya
 * pencarian dokumen modul seperti backend, jadi asisten menjawab umum dengan pagar yang sama:
 * tanpa dosis obat dan tanpa merek dagang.
 */
import {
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
  'Kamu adalah asisten Tanya Tani Muda untuk petani muda pemula di Indonesia. Jawab dalam Bahasa Indonesia secara ringkas (paling banyak 5 kalimat), ramah, dengan sapaan "kamu". Tulis teks biasa tanpa format markdown (tanpa tanda bintang atau pagar). ' +
  'Fokus pada budidaya sayuran dan tanaman pangan: persiapan lahan, bedengan, penyiraman, pemupukan umum, hama dan penyakit, panen. ' +
  'Bila pertanyaan di luar pertanian, arahkan kembali dengan sopan. Bila ragu, sarankan bertanya ke penyuluh. ' +
  'PAGAR KETAT: dilarang menyebutkan takaran dosis pestisida atau obat kimia dan dilarang menyebut merek dagang pestisida. Berikan tindakan budidaya yang aman.';

const JAWABAN_AMAN =
  'Tindakan yang disarankan: isolasi tanaman atau pangkas daun yang bergejala, perbaiki sirkulasi udara dan sanitasi lahan. Untuk penanganan obat atau pestisida yang tepat, konsultasikan dengan penyuluh pertanian setempat.';

/** GET /api/chat: indikator Online/Offline di kepala asisten; tidak memanggil penyedia AI. */
export function GET(): Response {
  return json({ terhubung: konfigurasi('teks') !== null });
}

export async function POST(req: Request): Promise<Response> {
  if (!asalSah(req)) return galat('TIDAK_DIIZINKAN', 403);
  const k = konfigurasi('teks');
  if (!k) return galat('AI_TIDAK_TERSEDIA', 503);

  let pesan: unknown;
  try {
    pesan = ((await req.json()) as { pesan?: unknown }).pesan;
  } catch {
    return galat('VALIDASI', 422);
  }
  if (typeof pesan !== 'string' || !pesan.trim() || pesan.length > 1000) {
    return galat('VALIDASI', 422);
  }
  if (!ambilJatah('chat', alamatIp(req))) return galat('BATAS_AI_TERCAPAI', 429);

  const isi = await panggilAi(k, [
    { role: 'system', content: SISTEM },
    { role: 'user', content: pesan.trim() },
  ]);
  if (!isi) return galat('AI_TIDAK_TERSEDIA', 502);
  return json({ jawaban: memuatDosis(isi) ? JAWABAN_AMAN : isi, model: k.model });
}

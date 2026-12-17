/**
 * Bagian bersama jembatan AI Vercel (/api/deteksi, /api/chat) untuk situs demo: meneruskan
 * permintaan ke penyedia AI yang kompatibel OpenAI (Dattio). Kunci hanya dibaca dari Environment
 * Variables Vercel (AI_BASE_URL, AI_API_KEY, AI_MODEL_TEKS, AI_MODEL_GAMBAR), tidak pernah
 * dikirim ke peramban. Berkas berawalan garis bawah tidak menjadi rute.
 *
 * Batas pemakaian per alamat IP disimpan di memori fungsi: cukup untuk menahan pemakaian
 * berlebihan saat lomba, tetapi bisa terhitung ulang bila Vercel menyalakan instans baru.
 */

export const BATAS = {
  deteksi: Number(process.env.AI_BATAS_DETEKSI ?? 10),
  chat: Number(process.env.AI_BATAS_CHAT ?? 30),
};
/** Ukuran foto base64 terbesar yang diterima (sekitar 3 MB gambar). */
export const MAKS_FOTO = 4_000_000;
const SEHARI_MS = 24 * 60 * 60 * 1000;

const hitungan = new Map<string, { jumlah: number; mulai: number }>();

/** True bila masih boleh, lalu menambah hitungan; false bila batas harian tercapai. */
export function ambilJatah(jenis: keyof typeof BATAS, ip: string): boolean {
  const kunci = `${jenis}:${ip}`;
  const sekarang = Date.now();
  const x = hitungan.get(kunci);
  if (!x || sekarang - x.mulai > SEHARI_MS) {
    hitungan.set(kunci, { jumlah: 1, mulai: sekarang });
    return true;
  }
  if (x.jumlah >= BATAS[jenis]) return false;
  x.jumlah += 1;
  return true;
}

export function alamatIp(req: Request): string {
  return (
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'tanpa-ip'
  );
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export const galat = (kode: string, status: number) => json({ galat: { kode } }, status);

/** Hanya halaman dari situs ini sendiri yang boleh memanggil (bukan situs lain lewat peramban). */
export function asalSah(req: Request): boolean {
  const asal = req.headers.get('origin');
  if (!asal) return true;
  try {
    return new URL(asal).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export function konfigurasi(model: 'teks' | 'gambar') {
  const kunci = process.env.AI_API_KEY ?? process.env.OPENAI_API_KEY;
  const alamat = (process.env.AI_BASE_URL ?? '').replace(/\/+$/, '');
  const nama = model === 'gambar' ? process.env.AI_MODEL_GAMBAR : process.env.AI_MODEL_TEKS;
  if (!kunci || !alamat || !nama) return null;
  return { kunci, alamat, model: nama };
}

type Pesan = { role: 'system' | 'user'; content: unknown };

/** Panggil /chat/completions; isi jawaban, atau null bila gagal atau kosong. */
export async function panggilAi(
  k: NonNullable<ReturnType<typeof konfigurasi>>,
  pesan: Pesan[],
): Promise<string | null> {
  try {
    const r = await fetch(`${k.alamat}/chat/completions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${k.kunci}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: k.model, messages: pesan }),
      signal: AbortSignal.timeout(55_000),
    });
    if (!r.ok) {
      console.error(`AI ${k.model} menjawab HTTP ${r.status}`);
      return null;
    }
    const data = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    const isi = data.choices?.[0]?.message?.content?.trim();
    if (!isi) console.error(`AI ${k.model} menjawab kosong`);
    return isi || null;
  } catch (e) {
    console.error(`AI ${k.model} gagal: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/** Pagar yang sama dengan backend (PemeriksaPagarAI): tidak boleh ada dosis obat. */
const POLA_DOSIS = [
  /\d+(?:[.,]\d+)?\s*(?:ml|mili|liter|l|gram|gr|g|kg|sendok|tetes|cc)\s*(?:per|\/)\s*(?:liter|l|tangki|pohon|tanaman|m2|m²|ha|bedeng|air)\b/iu,
  /\d+(?:[.,]\d+)?\s*(?:ml|mili|liter|l|gram|gr|g|kg|cc)\s*(?:dilarutkan|dicampur|disemprotkan)\b/iu,
  /\bdosis\s*(?::|\s)\s*\d+/iu,
];
export const memuatDosis = (teks: string) => POLA_DOSIS.some((p) => p.test(teks));

export const LANGKAH_AMAN = [
  'Isolasi tanaman atau pangkas daun yang bergejala agar tidak menyebar ke tanaman sehat.',
  'Perbaiki sirkulasi udara dan kurangi kelembapan di sekitar tanaman.',
  'Siram langsung ke media tanah, hindari membasahi daun secara berlebihan.',
];

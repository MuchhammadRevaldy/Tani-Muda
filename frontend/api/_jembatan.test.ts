// Berawalan garis bawah supaya Vercel tidak menjadikannya rute.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as chat } from './chat';
import { POST as deteksi } from './deteksi';

const FOTO = 'data:image/jpeg;base64,AAAA';

function minta(
  alamat: string,
  isi: unknown,
  ip = '1.1.1.1',
  origin = 'https://tani-muda.vercel.app',
) {
  return new Request(`https://tani-muda.vercel.app${alamat}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': ip, origin },
    body: JSON.stringify(isi),
  });
}

function jawabanAi(isi: string) {
  return vi.fn(async () =>
    Response.json({ choices: [{ message: { content: isi } }] }, { status: 200 }),
  );
}

beforeEach(() => {
  vi.stubEnv('AI_BASE_URL', 'https://ai.contoh/v1/');
  vi.stubEnv('AI_API_KEY', 'kunci-uji');
  vi.stubEnv('AI_MODEL_TEKS', 'model-teks');
  vi.stubEnv('AI_MODEL_GAMBAR', 'model-gambar');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/deteksi', () => {
  it('meneruskan foto ke model gambar dan merapikan JSON jawaban', async () => {
    const f = jawabanAi(
      'Hasil: {"dugaan":[{"nama":"Bercak daun","keyakinan":"tinggi","alasan":"bercak cokelat"}],"gejala_terlihat":["bercak"],"langkah_aman":["buang daun sakit"],"perlu_penyuluh":false,"catatan":"cek lagi"}',
    );
    vi.stubGlobal('fetch', f);
    const r = await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '2.2.2.2'));
    expect(r.status).toBe(200);
    const data = (await r.json()) as { hasil: { dugaan: { nama: string }[] }; model: string };
    expect(data.model).toBe('model-gambar');
    expect(data.hasil.dugaan[0]?.nama).toBe('Bercak daun');
    const [alamat, opsi] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(alamat).toBe('https://ai.contoh/v1/chat/completions');
    expect((opsi.headers as Record<string, string>).authorization).toBe('Bearer kunci-uji');
    expect(String(opsi.body)).toContain('"model":"model-gambar"');
  });

  it('langkah berisi dosis diganti langkah aman', async () => {
    vi.stubGlobal(
      'fetch',
      jawabanAi(
        '{"dugaan":[{"nama":"Karat","keyakinan":"sedang","alasan":"-"}],"langkah_aman":["Semprot 2 ml per liter air"]}',
      ),
    );
    const r = await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '3.3.3.3'));
    const data = (await r.json()) as { hasil: { langkah_aman: string[]; perlu_penyuluh: boolean } };
    expect(data.hasil.langkah_aman.join(' ')).not.toMatch(/ml per liter/);
    expect(data.hasil.perlu_penyuluh).toBe(true);
  });

  it('menolak foto tidak sah, situs lain, dan tanpa konfigurasi', async () => {
    vi.stubGlobal('fetch', jawabanAi('{}'));
    expect((await deteksi(minta('/api/deteksi', { foto_base64: 'bukan-foto' }))).status).toBe(422);
    expect(
      (await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '4.4.4.4', 'https://lain.com')))
        .status,
    ).toBe(403);
    vi.stubEnv('AI_API_KEY', '');
    vi.stubEnv('OPENAI_API_KEY', '');
    expect((await deteksi(minta('/api/deteksi', { foto_base64: FOTO }))).status).toBe(503);
  });

  it('jawaban kosong dari AI menjadi 502, batas harian menjadi 429', async () => {
    vi.stubGlobal('fetch', jawabanAi(''));
    expect((await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '5.5.5.5'))).status).toBe(
      502,
    );
    vi.stubGlobal('fetch', jawabanAi('{"dugaan":[]}'));
    // Batas dibaca saat modul dimuat (10); ip baru menghabiskan 10 jatah lalu ditolak.
    for (let i = 0; i < 10; i++) {
      expect((await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '6.6.6.6'))).status).toBe(
        200,
      );
    }
    expect((await deteksi(minta('/api/deteksi', { foto_base64: FOTO }, '6.6.6.6'))).status).toBe(
      429,
    );
  });
});

describe('/api/chat', () => {
  it('meneruskan pertanyaan ke model teks', async () => {
    const f = jawabanAi('Siram pagi dan sore, kamu.');
    vi.stubGlobal('fetch', f);
    const r = await chat(minta('/api/chat', { pesan: 'Kapan menyiram sawi?' }, '7.7.7.7'));
    expect(await r.json()).toEqual({ jawaban: 'Siram pagi dan sore, kamu.', model: 'model-teks' });
    expect(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body)).toContain(
      'Kapan menyiram sawi?',
    );
  });

  it('jawaban berisi dosis diganti saran aman; pesan kosong ditolak', async () => {
    vi.stubGlobal('fetch', jawabanAi('Pakai 5 ml per liter air.'));
    const r = await chat(minta('/api/chat', { pesan: 'obat ulat?' }, '8.8.8.8'));
    expect(((await r.json()) as { jawaban: string }).jawaban).toMatch(/penyuluh/);
    expect((await chat(minta('/api/chat', { pesan: '  ' }, '8.8.8.8'))).status).toBe(422);
  });
});

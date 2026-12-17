import { afterEach, describe, expect, it, vi } from 'vitest';
import { GalatApi } from '../galat';
import { deteksiLewatJembatan, tanyaLewatJembatan } from './jembatan-ai';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('jembatan AI situs demo', () => {
  it('tidak memanggil jaringan di tes atau localhost', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    expect(await tanyaLewatJembatan('halo')).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });

  it('situs demo: memakai jawaban jembatan; gagal atau tidak ada menjadi null', async () => {
    vi.stubEnv('VITE_JEMBATAN_AI', 'nyala');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ jawaban: 'Siram pagi.', model: 'glm' })),
    );
    expect(await tanyaLewatJembatan('halo')).toEqual({ jawaban: 'Siram pagi.', model: 'glm' });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('tidak ada', { status: 404 })),
    );
    expect(await deteksiLewatJembatan('data:image/jpeg;base64,AA')).toBeNull();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline');
      }),
    );
    expect(await tanyaLewatJembatan('halo')).toBeNull();
  });

  it('batas harian diteruskan sebagai galat BATAS_AI_TERCAPAI; bisa dimatikan', async () => {
    vi.stubEnv('VITE_JEMBATAN_AI', 'nyala');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 429 })),
    );
    await expect(tanyaLewatJembatan('halo')).rejects.toMatchObject({
      kode: 'BATAS_AI_TERCAPAI',
    });
    await expect(tanyaLewatJembatan('halo')).rejects.toBeInstanceOf(GalatApi);
    vi.stubEnv('VITE_JEMBATAN_AI', 'mati');
    expect(await tanyaLewatJembatan('halo')).toBeNull();
  });
});

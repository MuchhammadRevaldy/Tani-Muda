import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const uji = vi.hoisted(() => {
  vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'kunci-uji');
  return { idAkun: 'arif' as string | null, mutate: vi.fn() };
});

vi.mock('./penyedia-klien', () => ({ useSumberData: () => 'http' }));
vi.mock('./sesi', () => ({
  useSesi: () => ({ akun: uji.idAkun ? { pengguna: { id: uji.idAkun } } : null }),
}));
vi.mock('./kueri', () => ({ useSimpanLangganan: () => ({ mutate: uji.mutate }) }));
vi.mock('./pwa', async (asli) => ({
  ...(await asli<typeof import('./pwa')>()),
  dukunganPush: () => 'didukung',
  langgananSaatIni: async () => ({
    endpoint: 'https://push.contoh.test/hp-1',
    toJSON: () => ({
      endpoint: 'https://push.contoh.test/hp-1',
      keys: { p256dh: 'p', auth: 'a' },
    }),
  }),
}));

const { SinkronLanggananPush } = await import('./status-pengingat');

beforeEach(() => {
  uji.mutate.mockReset();
  vi.stubGlobal('Notification', { permission: 'granted' });
});
afterEach(() => vi.unstubAllGlobals());

describe('SinkronLanggananPush', () => {
  it('mengirim ulang langganan HP ini setiap kali akun yang masuk berganti', async () => {
    uji.idAkun = 'arif';
    const { rerender } = render(<SinkronLanggananPush />);
    await waitFor(() => expect(uji.mutate).toHaveBeenCalledTimes(1));
    expect(uji.mutate.mock.calls[0]?.[0]).toMatchObject({
      endpoint: 'https://push.contoh.test/hp-1',
    });

    rerender(<SinkronLanggananPush />);
    uji.idAkun = 'dewi';
    rerender(<SinkronLanggananPush />);
    await waitFor(() => expect(uji.mutate).toHaveBeenCalledTimes(2));
  });

  it('tidak mengirim apa pun sebelum izin notifikasi diberikan', async () => {
    vi.stubGlobal('Notification', { permission: 'default' });
    uji.idAkun = 'arif';
    render(<SinkronLanggananPush />);
    await new Promise((r) => setTimeout(r, 20));
    expect(uji.mutate).not.toHaveBeenCalled();
  });
});

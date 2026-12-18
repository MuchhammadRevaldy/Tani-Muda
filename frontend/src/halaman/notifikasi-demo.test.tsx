import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../api/penyedia-klien';
import { buatKlienTiruan } from '../api/tiruan/klien-tiruan';
import KartuCobaPengingat from './notifikasi-demo';

const tampilkan = vi.hoisted(() => vi.fn(async () => true));
vi.mock('../api/pwa', async (asli) => ({
  ...(await asli<typeof import('../api/pwa')>()),
  tampilkanNotifikasiLokal: tampilkan,
}));

async function pasang() {
  const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
  await t.kontrol.masukSebagai('petani-arif');
  render(
    <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
      <KartuCobaPengingat />
    </PenyediaKlienApi>,
  );
}

afterEach(() => {
  vi.useRealTimers();
  tampilkan.mockClear();
});

describe('Kartu coba pengingat (build demo)', () => {
  it('kirim sekarang menampilkan notifikasi contoh saat itu juga', async () => {
    await pasang();
    await userEvent.click(screen.getByRole('button', { name: 'Kirim sekarang' }));
    expect(tampilkan).toHaveBeenCalledOnce();
    expect(
      await screen.findByText('Notifikasi contoh ditampilkan di perangkat ini.'),
    ).toBeInTheDocument();
  });

  it('kirim 1 menit lagi menghitung mundur, lalu mengirim; bisa dibatalkan', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const pengguna = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await pasang();

    await pengguna.click(screen.getByRole('button', { name: 'Kirim 1 menit lagi' }));
    expect(screen.getByRole('status')).toHaveTextContent('dalam 60 detik');
    await pengguna.click(screen.getByRole('button', { name: 'Batalkan' }));
    await act(() => vi.advanceTimersByTimeAsync(61_000));
    expect(tampilkan).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('dibatalkan');

    await pengguna.click(screen.getByRole('button', { name: 'Kirim 1 menit lagi' }));
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(screen.getByRole('status')).toHaveTextContent('dalam 30 detik');
    expect(tampilkan).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(31_000));
    expect(tampilkan).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Kirim 1 menit lagi' })).toBeInTheDocument();
  });
});

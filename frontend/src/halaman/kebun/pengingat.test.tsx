import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../../api/penyedia-klien';
import { buatKlienTiruan } from '../../api/tiruan/klien-tiruan';
import { daftarRute } from '../../rute';

const SIKLUS = 'siklus-arif-sawi';

async function buka() {
  const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
  await t.kontrol.masukSebagai('petani-arif');
  render(
    <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
      <RouterProvider
        router={createMemoryRouter(daftarRute, { initialEntries: [`/kebun/${SIKLUS}/pengingat`] })}
      />
    </PenyediaKlienApi>,
  );
  await screen.findByRole('heading', { level: 1, name: 'Pengingat per siklus' });
  return t;
}

describe('pengingat yang diatur sendiri', () => {
  it('jam pagi bisa diketik sendiri lalu tersimpan', async () => {
    const t = await buka();
    const grupPagi = await screen.findByRole('group', { name: 'Jam pengingat pagi' });
    await userEvent.click(within(grupPagi).getByRole('button', { name: 'Atur sendiri' }));
    fireEvent.change(screen.getByLabelText('Jam pengingat pagi, ketik sendiri'), {
      target: { value: '09:15' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Simpan pengaturan' }));
    expect(await screen.findByText('Pengaturan pengingat tersimpan.')).toBeInTheDocument();
    expect((await t.klien.kebun.ambilPengingat(SIKLUS)).jam_pagi).toBe('09:15');
  });

  it('jam pagi di luar 04.00–11.00 ditolak sebelum disimpan', async () => {
    await buka();
    const grupPagi = await screen.findByRole('group', { name: 'Jam pengingat pagi' });
    await userEvent.click(within(grupPagi).getByRole('button', { name: 'Atur sendiri' }));
    fireEvent.change(screen.getByLabelText('Jam pengingat pagi, ketik sendiri'), {
      target: { value: '13:00' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Simpan pengaturan' }));
    expect(await screen.findByText('Pilih jam antara 04.00 dan 11.00.')).toBeInTheDocument();
  });

  it('pengingat buatan sendiri bisa ditambah, dimatikan, dan dihapus', async () => {
    const t = await buka();
    await userEvent.click(await screen.findByRole('button', { name: 'Tambah pengingat' }));
    await userEvent.type(screen.getByLabelText('Apa yang diingatkan'), 'Beli pupuk urea');
    await userEvent.click(screen.getByRole('button', { name: 'Setiap hari' }));
    await userEvent.click(screen.getByRole('button', { name: 'Simpan pengingat' }));

    expect(await screen.findByText('Pengingat tersimpan.')).toBeInTheDocument();
    expect(screen.getByText('Beli pupuk urea')).toBeInTheDocument();
    expect(screen.getByText('Setiap hari pukul 07.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('switch', { name: 'Pengingat Beli pupuk urea' }));
    expect(await screen.findByText('Mati · Setiap hari pukul 07.00')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Hapus pengingat Beli pupuk urea' }));
    expect(
      await screen.findByText('Belum ada. Tambahkan pengingatmu sendiri.'),
    ).toBeInTheDocument();
    expect(await t.klien.kebun.daftarPengingatPribadi(SIKLUS)).toEqual([]);
  });

  it('judul wajib diisi', async () => {
    await buka();
    await userEvent.click(await screen.findByRole('button', { name: 'Tambah pengingat' }));
    await userEvent.click(screen.getByRole('button', { name: 'Simpan pengingat' }));
    expect(await screen.findByText('Tulis apa yang perlu diingatkan.')).toBeInTheDocument();
  });
});

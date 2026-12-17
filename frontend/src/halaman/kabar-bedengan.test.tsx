import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../api/penyedia-klien';
import { buatKlienTiruan } from '../api/tiruan/klien-tiruan';
import { daftarRute } from '../rute';

async function buka(alamat: string) {
  const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
  await t.kontrol.masukSebagai('petani-arif');
  const router = createMemoryRouter(daftarRute, { initialEntries: [alamat] });
  render(
    <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
      <RouterProvider router={router} />
    </PenyediaKlienApi>,
  );
  return router;
}

beforeEach(() => localStorage.clear());

describe('halaman Kabar', () => {
  it('menampilkan pembaruan berlabel Baru, lalu menandai semuanya sudah dilihat', async () => {
    await buka('/kabar');
    await screen.findByRole('heading', { level: 1, name: 'Kabar' });
    expect(screen.getByText('Resep baru dan perkiraan bedengan')).toBeInTheDocument();
    expect(screen.getAllByText('Baru').length).toBeGreaterThan(0);
    expect(localStorage.getItem('tani-muda:kabar-dilihat')).toBe('2026-12-18-resep');
  });
});

describe('rancang bedengan di langkah 2 Hitung', () => {
  it('lahan 25 × 5 m untuk pakcoy: jumlah bedengan, tanaman, saran pendamping, dan pakai luas', async () => {
    const router = await buka('/hitung/metode?komoditas=pakcoy&metode=bedengan');
    await screen.findByRole('heading', { name: 'Rancang bedengan' });
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Panjang lahan'), '25');
    await user.type(screen.getByLabelText('Lebar lahan'), '5');

    expect(screen.getByText('Jumlah bedengan').nextSibling).toHaveTextContent('4');
    expect(screen.getByText('Ukuran tiap bedengan').nextSibling).toHaveTextContent('0,95 × 24,5 m');
    expect(screen.getByText('Tanaman per bedengan').nextSibling).toHaveTextContent('488 tanaman');
    expect(screen.getByText('Total tanaman').nextSibling).toHaveTextContent('1.952 tanaman');
    expect(screen.getByText('Cocok ditanam bersama')).toBeInTheDocument();
    expect(screen.getByText('Bawang daun')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Pakai luas 125 m² untuk hitungan modal' }),
    );
    expect(router.state.location.search).toContain('nilai=125');
  });

  it('lahan terlalu sempit memberi penjelasan', async () => {
    await buka('/hitung/metode?komoditas=jagung&metode=bedengan');
    await screen.findByRole('heading', { name: 'Rancang bedengan' });
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Panjang lahan'), '10');
    await user.type(screen.getByLabelText('Lebar lahan'), '0,5');
    expect(screen.getByText(/Lahan terlalu sempit/)).toBeInTheDocument();
  });
});

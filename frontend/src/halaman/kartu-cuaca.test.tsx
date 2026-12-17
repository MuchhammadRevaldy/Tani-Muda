import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../api/penyedia-klien';
import { buatKlienTiruan } from '../api/tiruan/klien-tiruan';
import { KartuCuaca } from './beranda/kartu-cuaca';

describe('kartu cuaca ringkas di Beranda HP', () => {
  it('chip kecocokan bisa diganti ke tanaman lain', async () => {
    const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
    await t.kontrol.masukSebagai('petani-arif');
    render(
      <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
        <KartuCuaca ringkas />
      </PenyediaKlienApi>,
    );
    const kartu = await screen.findByRole('region', { name: 'Cuaca dan suhu desa' });
    const pilih = await within(kartu).findByLabelText('Cek kecocokan suhu untuk tanaman');
    expect(within(pilih as HTMLSelectElement).getAllByRole('option').length).toBeGreaterThan(5);
    await userEvent.selectOptions(pilih, 'jagung');
    expect(kartu).toHaveTextContent(/Jagung manis: (cocok|perhatikan)/);
  });
});

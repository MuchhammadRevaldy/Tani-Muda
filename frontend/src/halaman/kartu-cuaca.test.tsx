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
    await userEvent.click(
      await within(kartu).findByRole('button', { name: /Cek kecocokan suhu untuk tanaman/ }),
    );
    const lembar = await screen.findByRole('dialog', { name: 'Cek kecocokan suhu' });
    expect(within(lembar).getAllByRole('button', { pressed: false }).length).toBeGreaterThan(5);
    await userEvent.click(within(lembar).getByRole('button', { name: /Jagung manis/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(kartu).toHaveTextContent(/Jagung manis: (cocok|perhatikan)/);
  });
});

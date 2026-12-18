import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../api/penyedia-klien';
import { buatKlienTiruan } from '../api/tiruan/klien-tiruan';
import { ChatbotMengambang } from './chatbot-mengambang';

// jsdom tidak punya scrollIntoView.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

async function pasang(terhubung: boolean) {
  const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
  await t.kontrol.masukSebagai('petani-arif');
  await t.klien.akun.setujuAi();
  vi.spyOn(t.klien.chatbot, 'status').mockResolvedValue({ terhubung });
  render(
    <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
      <ChatbotMengambang />
    </PenyediaKlienApi>,
  );
  await userEvent.click(await screen.findByRole('button', { name: 'Buka Tanya Tani Muda' }));
  return screen.getByRole('dialog', { name: 'Panel Tanya Tani Muda' });
}

describe('ChatbotMengambang', () => {
  it('satu pertanyaan tampil sekali walau riwayat dari server dimuat ulang', async () => {
    const panel = await pasang(true);
    await userEvent.type(within(panel).getByRole('textbox'), 'Kapan sawi dipanen?');
    await userEvent.click(within(panel).getByRole('button', { name: 'Kirim pesan' }));

    expect(await within(panel).findByText(/Terkait "Kapan sawi dipanen\?"/)).toBeInTheDocument();
    expect(within(panel).getAllByText('Kapan sawi dipanen?')).toHaveLength(1);
    expect(within(panel).getAllByText(/Terkait "Kapan sawi dipanen\?"/)).toHaveLength(1);
  });

  it('kepala panel menandai AI Online atau Offline', async () => {
    const panel = await pasang(true);
    expect(await within(panel).findByText('Online')).toBeInTheDocument();
  });

  it('Offline bila AI belum terhubung', async () => {
    const panel = await pasang(false);
    expect(await within(panel).findByText('Offline')).toBeInTheDocument();
  });
});

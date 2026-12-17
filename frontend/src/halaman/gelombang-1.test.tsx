/**
 * Tes halaman gelombang 1 (T4.01, T4.09, T4.33, T4.34) terhadap rute aplikasi dan klien tiruan
 * sungguhan dengan penyimpanan memori.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { buatQueryClient, PenyediaKlienApi } from '../api/penyedia-klien';
import { buatKlienTiruan } from '../api/tiruan/klien-tiruan';
import { daftarRute } from '../rute';

type Tiruan = ReturnType<typeof buatKlienTiruan>;

async function buka(alamat: string, siapkan?: (t: Tiruan) => Promise<void>) {
  const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
  await siapkan?.(t);
  const router = createMemoryRouter(daftarRute, { initialEntries: [alamat] });
  render(
    <PenyediaKlienApi klien={t.klien} kontrol={t.kontrol} queryClient={buatQueryClient()}>
      <RouterProvider router={router} />
    </PenyediaKlienApi>,
  );
  return { t, router };
}

async function isiKode(kode: string) {
  await userEvent.click(screen.getByLabelText('Angka ke-1'));
  await userEvent.paste(kode);
}

/** Pengguna baru yang sudah daftar dan memastikan email (belum memilih peran). */
async function daftarBaru(x: Tiruan) {
  await x.klien.akun.daftar({
    username: 'rina.agustina',
    email: 'rina@contoh.id',
    nomor_hp: '0857 1234 5678',
    sandi: 'rahasia-123',
    setuju_privasi: true,
  });
  await x.klien.akun.verifikasiOtp({
    email: 'rina@contoh.id',
    kode: x.kontrol.kodeUji('rina@contoh.id') as string,
  });
}

describe('Masuk (username/email, sandi, lalu OTP email)', () => {
  it('isian kosong dan sandi salah ditolak dengan pesan', async () => {
    await buka('/masuk');
    await userEvent.click(await screen.findByRole('button', { name: 'Masuk' }));
    expect(await screen.findByText('Isi username atau email dulu')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Username atau email'), 'petani-arif');
    await userEvent.type(screen.getByLabelText('Sandi'), 'salah-sekali');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByText('Username, email, atau sandi salah')).toBeInTheDocument();
  });

  it('akun demo langsung masuk dengan sandi demo, tanpa kode', async () => {
    const { router } = await buka('/masuk');
    await userEvent.type(await screen.findByLabelText('Username atau email'), 'petani-arif');
    await userEvent.type(screen.getByLabelText('Sandi'), 'tanimuda123');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(
      await screen.findByRole('heading', { name: /^Selamat (pagi|siang|sore|malam), Arif$/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/beranda');
  });

  it('akun biasa: sandi benar lalu kode dari email; kode salah ditolak', async () => {
    const { t, router } = await buka('/masuk', async (x) => {
      await daftarBaru(x);
      await x.klien.akun.keluar();
    });
    await userEvent.type(await screen.findByLabelText('Username atau email'), 'rina@contoh.id');
    await userEvent.type(screen.getByLabelText('Sandi'), 'rahasia-123');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(
      await screen.findByRole('heading', { name: 'Masukkan kode dari email' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/ri•+@contoh.id/)).toBeInTheDocument();
    const benar = t.kontrol.kodeUji('rina@contoh.id') as string;
    await isiKode(benar === '000000' ? '111111' : '000000');
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Kode salah');
    await isiKode(benar);
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('heading', { name: 'Lengkapi akun' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pilih-peran');
  });
});

describe('Daftar dan Lupa sandi', () => {
  it('daftar: isian diperiksa, privasi wajib, lalu kode email membuka Lengkapi akun', async () => {
    const { t, router } = await buka('/daftar');
    await userEvent.click(await screen.findByRole('button', { name: 'Daftar' }));
    expect(screen.getByText(/Username 3–30 karakter/)).toBeInTheDocument();
    expect(screen.getByText('Centang persetujuan kebijakan privasi dulu')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Username'), 'petani-arif');
    await userEvent.type(screen.getByLabelText('Email'), 'rina@contoh.id');
    await userEvent.type(screen.getByLabelText('Nomor HP'), '0857 1234 5678');
    await userEvent.type(screen.getByLabelText('Sandi'), 'rahasia-123');
    await userEvent.type(screen.getByLabelText('Ulangi sandi'), 'rahasia-124');
    await userEvent.click(screen.getByLabelText('Saya setuju dengan kebijakan privasi Tani Muda'));
    await userEvent.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(screen.getByText('Sandi dan ulangi sandi belum sama')).toBeInTheDocument();

    // Teks draf kebijakan privasi bisa dibaca.
    await userEvent.click(screen.getByRole('button', { name: 'Baca kebijakan privasi (draf)' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Draf: menunggu tinjauan/)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    await userEvent.clear(screen.getByLabelText('Ulangi sandi'));
    await userEvent.type(screen.getByLabelText('Ulangi sandi'), 'rahasia-123');
    await userEvent.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(await screen.findByText(/Username ini sudah dipakai/)).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Username'));
    await userEvent.type(screen.getByLabelText('Username'), 'rina.agustina');
    await userEvent.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(await screen.findByRole('heading', { name: 'Pastikan emailmu' })).toBeInTheDocument();
    await isiKode(t.kontrol.kodeUji('rina@contoh.id') as string);
    await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('heading', { name: 'Lengkapi akun' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/pilih-peran');
    const akun = await t.klien.akun.ambil();
    expect(akun?.pengguna).toMatchObject({ username: 'rina.agustina', email: 'rina@contoh.id' });
    expect(akun?.pengguna.setuju_privasi_pada).not.toBeNull();
  });

  it('lupa sandi: kode ke email, sandi baru, lalu masuk dengan sandi baru', async () => {
    const { t, router } = await buka('/masuk', async (x) => {
      await daftarBaru(x);
      await x.klien.akun.keluar();
    });
    await userEvent.click(await screen.findByRole('link', { name: 'Lupa sandi?' }));
    await userEvent.type(await screen.findByLabelText('Email'), 'rina@contoh.id');
    await userEvent.click(screen.getByRole('button', { name: 'Kirim kode' }));
    expect(await screen.findByRole('heading', { name: 'Buat sandi baru' })).toBeInTheDocument();
    await isiKode(t.kontrol.kodeUjiSandi('rina@contoh.id') as string);
    await userEvent.type(screen.getByLabelText('Sandi baru'), 'sandi-baru-99');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan sandi baru' }));
    expect(await screen.findByText(/Sandi baru tersimpan/)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/masuk');
    const r = await t.klien.akun.masuk({ identitas: 'rina.agustina', sandi: 'sandi-baru-99' });
    expect(r.perlu_otp).toBe(true);
  });

  it('pengguna baru memilih peran petani dengan desa (T4.34)', async () => {
    const { t, router } = await buka('/pilih-peran', daftarBaru);
    expect(await screen.findByRole('heading', { name: 'Lengkapi akun' })).toBeInTheDocument();
    // Admin tidak bisa dipilih sendiri.
    expect(screen.queryByRole('radio', { name: /^Admin/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /^Petani/ }));
    await userEvent.type(screen.getByLabelText('Nama lengkap'), 'Rina Agustina');
    await userEvent.click(screen.getByRole('button', { name: 'Simpan dan lanjut' }));
    expect(await screen.findByText('Isi desa lahanmu dulu')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Kabupaten / Kota'), { target: { value: '33.10' } });
    await waitFor(() => {
      const selectKec = screen.getByLabelText('Kecamatan') as HTMLSelectElement;
      expect(selectKec.options.length).toBeGreaterThan(0);
    });
    fireEvent.change(screen.getByLabelText('Kecamatan'), { target: { value: '33.10.16' } });
    await waitFor(() => {
      const selectDesa = screen.getByLabelText('Desa / Kelurahan') as HTMLSelectElement;
      expect(selectDesa.options.length).toBeGreaterThan(0);
    });
    fireEvent.change(screen.getByLabelText('Desa / Kelurahan'), {
      target: { value: '33.10.16.2013' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Simpan dan lanjut' }));
    expect(await screen.findByText('Mulai siklus tanam pertamamu')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/beranda');
    const akun = await t.klien.akun.ambil();
    expect(akun?.pengguna).toMatchObject({ peran: 'petani', nama: 'Rina Agustina' });
  });
});

describe('Pemilih akun demo (T4.01)', () => {
  it('masuk sebagai pembeli lalu diarahkan ke halaman pembeli', async () => {
    const { router } = await buka('/akun-demo');
    await userEvent.click(await screen.findByRole('button', { name: 'Masuk sebagai Ratna' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/pembeli'));
  });

  it('tanpa kontrol pengembangan (bukan data tiruan) hanya menampilkan penjelasan', async () => {
    const t = buatKlienTiruan({ tampilkanResepContoh: true, kv: null });
    const router = createMemoryRouter(daftarRute, { initialEntries: ['/akun-demo'] });
    render(
      <PenyediaKlienApi klien={t.klien} kontrol={null} queryClient={buatQueryClient()}>
        <RouterProvider router={router} />
      </PenyediaKlienApi>,
    );
    expect(await screen.findByText(/hanya ada saat memakai data tiruan/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Masuk sebagai/ })).not.toBeInTheDocument();
  });
});

describe('Beranda petani (T4.09)', () => {
  it('menampilkan siklus, label contoh, tugas terlambat, dan tawaran pesanan', async () => {
    await buka('/beranda', (t) => t.kontrol.masukSebagai('petani-arif'));
    expect(
      await screen.findByRole('heading', { name: /^Selamat (pagi|siang|sore|malam), Arif$/ }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Sawi hijau · Kebun belakang rumah', level: 2 }),
    ).toBeInTheDocument();
    expect(
      (await screen.findAllByText('CONTOH, belum divalidasi penyuluh')).length,
    ).toBeGreaterThan(0);
    expect(await screen.findByText('Terlambat 2 hari')).toBeInTheDocument();
    // Ringkasan tugas dan chip di kartu pemilih siklus (AG-17).
    expect(screen.getAllByText('1 terlambat')).toHaveLength(2);
    const pemilih = screen.getByRole('radiogroup', { name: 'Pilih siklus' });
    expect(
      within(pemilih).getByRole('radio', {
        name: 'Sawi hijau · Kebun belakang rumah, 1 terlambat',
      }),
    ).toHaveAttribute('aria-checked', 'true');
    expect(await screen.findByText('Besok: Pupuk 2')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Katering Bu Ratna' })).toBeInTheDocument();
  });

  it('centang tugas menandai selesai lewat klien API', async () => {
    const { t } = await buka('/beranda', (x) => x.kontrol.masukSebagai('petani-arif'));
    // Siram ada di beberapa siklus (sawi dan petak-petak pesanan); centang yang pertama saja.
    const centang = await screen.findAllByRole('checkbox', {
      name: 'Tandai selesai: Siram pagi dan sore',
    });
    await userEvent.click(centang[0]!);
    // Tugas hari ini tetap tampil tercentang sampai besok.
    const sudah = await screen.findAllByRole('checkbox', {
      name: 'Batalkan selesai: Siram pagi dan sore',
    });
    expect(sudah).toHaveLength(1);
    expect(sudah[0]).toHaveAttribute('aria-checked', 'true');
    const tugas = await t.klien.kebun.tugasHariIni();
    expect(
      tugas.filter((x) => x.judul === 'Siram pagi dan sore' && x.status === 'selesai'),
    ).toHaveLength(1);
  });

  it('memilih siklus hidroponik menampilkan pil hasil ukur dan tombol Isi angka', async () => {
    await buka('/beranda?siklus=siklus-arif-hidro', (t) => t.kontrol.masukSebagai('petani-arif'));
    expect(
      await screen.findByRole('heading', { name: 'Sawi hijau · Rak hidroponik teras', level: 2 }),
    ).toBeInTheDocument();
    expect(await screen.findByText('pH 6,3 · normal')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Isi angka' }).length).toBeGreaterThan(0);
  });

  it('petani tanpa siklus melihat ajakan mulai siklus (papan 05)', async () => {
    await buka('/beranda', (t) => t.kontrol.masukSebagai('petani-sari'));
    expect(await screen.findByText('Mulai siklus tanam pertamamu')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mulai siklus tanam' })).toHaveAttribute(
      'href',
      '/hitung/tanaman',
    );
  });
});

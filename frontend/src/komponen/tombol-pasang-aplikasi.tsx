/**
 * Tombol "Pasang aplikasi" untuk HP (Halaman depan dan kartu Tampilan di Profil). Android/Chrome:
 * dialog pasang bawaan peramban. iPhone: petunjuk Bagikan → Tambah ke Layar Utama. Tidak tampil bila
 * sudah terpasang atau peramban tidak mendukung pemasangan.
 */
import { useState } from 'react';
import { pasangAplikasi, useKeadaanPasang } from '../api/pasang-aplikasi';
import { cx } from './gabung-kelas';
import { Ikon } from './ikon';
import { Dialog } from './dialog';
import { kelasTombol, Tombol } from './tombol';

export const teksPasang = {
  tombol: 'Pasang aplikasi di HP',
  keterangan: 'Buka Tani Muda langsung dari layar utama HP, seperti aplikasi biasa.',
  sudah: 'Tani Muda sudah terpasang di HP ini.',
  judulIos: 'Pasang di iPhone',
  langkahIos: [
    'Buka halaman ini di Safari.',
    'Ketuk tombol Bagikan (kotak dengan panah ke atas) di bawah layar.',
    'Pilih "Tambah ke Layar Utama", lalu ketuk Tambah.',
  ],
  mengerti: 'Mengerti',
} as const;

export function TombolPasangAplikasi({
  varian = 'sekunder',
  penuh = true,
  tampilkanSudah = false,
  className,
}: {
  varian?: 'utama' | 'sekunder';
  penuh?: boolean;
  /** Tampilkan keterangan "sudah terpasang" (kartu Tampilan), bukan menyembunyikan tombol. */
  tampilkanSudah?: boolean;
  className?: string;
}) {
  const keadaan = useKeadaanPasang();
  const [petunjukIos, setPetunjukIos] = useState(false);

  if (keadaan === 'terpasang') {
    return tampilkanSudah ? (
      <p className={cx('m-0 flex items-center gap-2 text-daun-tua', className)}>
        <Ikon nama="centang" ukuran={20} />
        {teksPasang.sudah}
      </p>
    ) : null;
  }
  if (keadaan === 'tidak') return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (keadaan === 'ios' ? setPetunjukIos(true) : void pasangAplikasi())}
        className={cx(kelasTombol(varian, penuh), 'gap-2', className)}
      >
        <Ikon nama="unduh" ukuran={20} />
        {teksPasang.tombol}
      </button>
      <Dialog
        terbuka={petunjukIos}
        onTutup={() => setPetunjukIos(false)}
        judul={teksPasang.judulIos}
      >
        <div className="flex flex-col gap-4">
          <ol className="m-0 flex flex-col gap-2 pl-5">
            {teksPasang.langkahIos.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ol>
          <Tombol penuh onClick={() => setPetunjukIos(false)}>
            {teksPasang.mengerti}
          </Tombol>
        </div>
      </Dialog>
    </>
  );
}

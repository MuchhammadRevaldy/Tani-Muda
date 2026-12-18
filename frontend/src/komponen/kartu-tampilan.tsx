/**
 * Pengaturan tampilan: tema terang, gelap, atau mengikuti HP, dan tombol pasang aplikasi (HP). Dipakai di Profil petani dan Profil
 * pembeli; panel admin dan penyuluh memakai TombolTema di kepala halaman.
 */
import { usePilihanTema, type PilihanTema } from '../api/tema';
import { Kartu } from './kartu';
import { PilPilihan } from './pilihan';
import { TombolPasangAplikasi, teksPasang } from './tombol-pasang-aplikasi';

export const teksTampilan = {
  judul: 'Tampilan',
  keterangan: 'Mode gelap lebih nyaman di malam hari dan menghemat baterai di layar AMOLED.',
  label: 'Tema',
  pilihan: { terang: 'Terang', gelap: 'Gelap', sistem: 'Ikuti HP' } satisfies Record<
    PilihanTema,
    string
  >,
  tombol: (p: PilihanTema) =>
    p === 'gelap' ? 'Tema: gelap' : p === 'terang' ? 'Tema: terang' : 'Tema: ikuti HP',
} as const;

const URUTAN: PilihanTema[] = ['terang', 'gelap', 'sistem'];

export function KartuTampilan() {
  const [pilihan, ubah] = usePilihanTema();
  return (
    <Kartu judul={teksTampilan.judul} keterangan={teksTampilan.keterangan} tingkatJudul={2}>
      <PilPilihan
        label={teksTampilan.label}
        gaya="segmen"
        nilai={pilihan}
        onPilih={ubah}
        opsi={URUTAN.map((p) => ({ nilai: p, label: teksTampilan.pilihan[p] }))}
      />
      {/* Pasang sebagai aplikasi: hanya di HP (desktop tetap lewat menu peramban). */}
      <div className="mt-4 flex flex-col gap-2 border-t border-garis pt-4 lg:hidden">
        <span className="text-keterangan text-teks-pendukung">{teksPasang.keterangan}</span>
        <TombolPasangAplikasi tampilkanSudah />
      </div>
    </Kartu>
  );
}

/** Tombol ringkas di kepala panel: berganti terang → gelap → ikuti HP. */
export function TombolTema() {
  const [pilihan, ubah] = usePilihanTema();
  const berikut = URUTAN[(URUTAN.indexOf(pilihan) + 1) % URUTAN.length] ?? 'terang';
  return (
    <button
      type="button"
      onClick={() => ubah(berikut)}
      className="fokus-cincin inline-flex min-h-sentuh cursor-pointer items-center whitespace-nowrap rounded-md border-0 bg-transparent px-3 font-medium text-teks"
    >
      {teksTampilan.tombol(pilihan)}
    </button>
  );
}

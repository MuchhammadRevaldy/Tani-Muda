/**
 * Halaman Kabar (/kabar untuk petani, /pembeli/kabar untuk pembeli): pembaruan Tani Muda dan kabar
 * harga panen dari berita. Dibuka lewat tombol lonceng di Beranda HP atau menu akun desktop.
 */
import { useEffect, useState } from 'react';
import { pembaruanBelumDilihat, tandaiKabarDilihat } from '../api/kabar';
import { useHargaBerita, useKomoditas } from '../api/kueri';
import { Ikon } from '../komponen/ikon';
import { Kartu } from '../komponen/kartu';
import { LabelKecil } from '../komponen/label-kecil';
import { HeaderHalaman } from '../komponen/navigasi';
import { fiturAktif } from '../lib/fitur';
import { formatRupiah, formatTanggal } from '../lib/format';
import { PEMBARUAN, teksKabar as t } from '../teks/kabar';

function tanggalBerita(tgl: string): string {
  try {
    return formatTanggal(tgl.slice(0, 10), { tanpaHari: true, denganTahun: true });
  } catch {
    return tgl;
  }
}

function KabarHarga() {
  const aktif = fiturAktif('HARGA_BERITA');
  const beritaQ = useHargaBerita(undefined, aktif);
  const komoditasQ = useKomoditas();
  if (!aktif) return null;
  const nama = (id: string) => komoditasQ.data?.find((k) => k.id === id)?.nama ?? id;
  const daftar = (beritaQ.data ?? []).slice(0, 12);
  return (
    <Kartu judul={t.berita} keterangan={t.beritaKet} tingkatJudul={2}>
      {daftar.length ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {daftar.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-1 border-b border-garis py-3 last:border-b-0"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold">{nama(b.komoditas_id)}</span>
                <span>
                  <span className="font-bold text-tanah">{formatRupiah(b.harga)}</span>
                  <span className="text-keterangan text-teks-pendukung"> / {b.satuan}</span>
                </span>
              </span>
              <span className="text-keterangan text-teks-pendukung">
                {b.lokasi} · {tanggalBerita(b.tanggal_berita)} · {b.media}
              </span>
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="fokus-cincin inline-flex min-h-sentuh items-center gap-1 self-start font-semibold text-daun-tua"
              >
                {t.bacaBerita}
                <Ikon nama="panah-kanan" ukuran={16} />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-teks-pendukung">{beritaQ.isPending ? null : t.beritaKosong}</p>
      )}
    </Kartu>
  );
}

export function HalamanKabar() {
  // Label "Baru" dihitung sekali saat halaman dibuka, lalu semuanya ditandai sudah dilihat.
  const [baru] = useState(pembaruanBelumDilihat);
  useEffect(() => tandaiKabarDilihat(), []);
  return (
    <>
      <HeaderHalaman judul={t.judul} keterangan={t.keterangan} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Kartu judul={t.pembaruan} tingkatJudul={2}>
          <ol className="m-0 flex list-none flex-col p-0">
            {PEMBARUAN.map((x) => (
              <li key={x.id} className="flex gap-3 border-b border-garis py-3 last:border-b-0">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-md bg-daun-lembut text-daun-tua">
                  <Ikon nama="bintang" ukuran={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{x.judul}</span>
                    {baru.has(x.id) ? <LabelKecil nada="segera">{t.baru}</LabelKecil> : null}
                  </span>
                  <span className="text-keterangan text-teks-pendukung">
                    {formatTanggal(x.tanggal)}
                  </span>
                  <span>{x.isi}</span>
                </span>
              </li>
            ))}
          </ol>
        </Kartu>
        <KabarHarga />
      </div>
    </>
  );
}

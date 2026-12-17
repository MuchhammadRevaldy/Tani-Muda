/**
 * Kartu "Rancang bedengan" di langkah 2 (cara tanam bedengan): petani mengisi panjang × lebar lahan,
 * lalu tampil jumlah bedengan, ukuran, tanaman per bedengan, total tanaman, dan saran tanaman
 * pendamping. Hitungan dari `rancangBedengan`; luasnya bisa langsung dipakai untuk hitungan modal.
 */
import { useState } from 'react';
import { Ikon } from '../../komponen/ikon';
import { Kartu } from '../../komponen/kartu';
import { KolomIsian } from '../../komponen/kolom-isian';
import { Tombol } from '../../komponen/tombol';
import { formatDesimal, parseAngka, titikRibuan } from '../../lib/format';
import { ATURAN_BEDENGAN, UKURAN_BEDENGAN, rancangBedengan } from '../../lib/rancangan-bedengan';
import { teksHitung as t } from '../../teks/hitung';

const angka = (n: number) => (Number.isInteger(n) ? titikRibuan(n) : formatDesimal(n, 2));

function Angka({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-md bg-embun-pagi px-3 py-2.5">
      <dt className="text-keterangan text-teks-pendukung">{label}</dt>
      <dd className="m-0 font-semibold">{nilai}</dd>
    </div>
  );
}

function DaftarSaran({
  judul,
  isi,
  ikon,
  nada,
}: {
  judul: string;
  isi: string[];
  ikon: 'centang' | 'peringatan';
  nada: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-medium">{judul}</span>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {isi.map((x) => (
          <li key={x} className="flex items-start gap-2">
            <Ikon nama={ikon} ukuran={18} className={`mt-0.5 flex-none ${nada}`} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function KartuRancangBedengan({
  komoditasId,
  onPakaiLuas,
}: {
  komoditasId: string;
  onPakaiLuas: (m2: number) => void;
}) {
  const [panjang, setPanjang] = useState('');
  const [lebar, setLebar] = useState('');
  if (!ATURAN_BEDENGAN[komoditasId]) return null;

  const p = parseAngka(panjang);
  const l = parseAngka(lebar);
  const diisi = p !== null && l !== null && p > 0 && l > 0;
  const hasil = diisi ? rancangBedengan(komoditasId, p, l) : null;
  const luas = diisi ? Math.round(p * l * 100) / 100 : null;

  return (
    <Kartu judul={t.rancangJudul} keterangan={t.rancangKet} tingkatJudul={2}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <KolomIsian
            label={t.panjangLahan}
            inputMode="decimal"
            placeholder="25"
            value={panjang}
            onChange={(e) => setPanjang(e.target.value)}
            akhiran={t.meter}
          />
          <KolomIsian
            label={t.lebarLahan}
            inputMode="decimal"
            placeholder="5"
            value={lebar}
            onChange={(e) => setLebar(e.target.value)}
            akhiran={t.meter}
          />
        </div>

        {diisi && !hasil ? (
          <p role="status" className="m-0 text-teks-pendukung">
            {t.lahanSempit}
          </p>
        ) : null}

        {hasil ? (
          <div role="status" className="flex flex-col gap-4">
            <dl className="m-0 grid grid-cols-2 gap-2">
              <Angka label={t.jumlahBedengan} nilai={titikRibuan(hasil.jumlahBedengan)} />
              <Angka
                label={t.ukuranBedengan}
                nilai={t.nilaiUkuran(angka(hasil.lebarBedengan), angka(hasil.panjangBedengan))}
              />
              <Angka
                label={t.tanamanPerBedengan}
                nilai={t.nilaiTanaman(titikRibuan(hasil.tanamanPerBedengan))}
              />
              <Angka
                label={t.totalTanaman}
                nilai={t.nilaiTanaman(titikRibuan(hasil.totalTanaman))}
              />
            </dl>
            <p className="m-0 flex items-start gap-2">
              <Ikon nama="luas" ukuran={20} className="mt-0.5 flex-none text-daun-tua" />
              <span>
                {t.susunanBedengan(
                  hasil.barisPerBedengan,
                  hasil.aturan.jarakBaris,
                  hasil.aturan.jarakTanam,
                  UKURAN_BEDENGAN.parit * 100,
                )}
              </span>
            </p>
            <DaftarSaran
              judul={t.pendamping}
              isi={hasil.aturan.pendamping}
              ikon="centang"
              nada="text-daun-tua"
            />
            <DaftarSaran
              judul={t.hindari}
              isi={hasil.aturan.hindari}
              ikon="peringatan"
              nada="text-tanah"
            />
            <p className="m-0 flex items-start gap-2 rounded-md bg-daun-lembut px-3 py-2.5">
              <Ikon nama="info" ukuran={20} className="mt-0.5 flex-none text-daun-tua" />
              <span>{hasil.aturan.catatan}</span>
            </p>
            <p className="m-0 text-keterangan text-teks-pendukung">{t.catatanBedengan}</p>
            {luas !== null ? (
              <Tombol varian="sekunder" penuh onClick={() => onPakaiLuas(luas)}>
                {t.pakaiLuas(angka(luas))}
              </Tombol>
            ) : null}
          </div>
        ) : null}
      </div>
    </Kartu>
  );
}

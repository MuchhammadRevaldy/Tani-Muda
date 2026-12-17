/**
 * Pengingat per siklus (papan 26, T4.14, PRD P0-38, P1-05): pilih siklus, jam pagi (pilihan cepat
 * atau diketik sendiri, 04.00–11.00), pengingat sore dan jamnya (12.00–21.00), saklar per tipe
 * tugas, "Lewati siram saat hujan" segera hadir, contoh notifikasi dari `tugasUntukNotifikasi`, dan
 * pengingat buatan petani sendiri (sekali, setiap hari, atau setiap minggu). Mematikan tipe tidak
 * menghapus tugas dari jadwal dan beranda.
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adalahGalatApi } from '../../api/galat';
import {
  useBuatPengingatPribadi,
  useDaftarSiklus,
  useHapusPengingatPribadi,
  useKomoditas,
  useLahan,
  usePengingat,
  usePengingatPribadi,
  useUbahPengingat,
  useUbahPengingatPribadi,
} from '../../api/kueri';
import { pengaturanKeDomain, tugasKeDomain } from '../../api/peta';
import { useHariIni } from '../../api/sesi';
import type { PengaturanPengingat, PengingatPribadi, UlangPengingat } from '../../api/tipe';
import { Ikon, IkonTipeTugas, type TipeTugas } from '../../komponen/ikon';
import { Kartu } from '../../komponen/kartu';
import { KolomIsian, PesanKolom } from '../../komponen/kolom-isian';
import { LabelKecil } from '../../komponen/label-kecil';
import { PilihTanggal } from '../../komponen/pilih-tanggal';
import { PilPilihan, Saklar } from '../../komponen/pilihan';
import { Tombol } from '../../komponen/tombol';
import { useLayarLebar } from '../../komponen/use-layar-lebar';
import { formatTanggal, namaHari } from '../../lib/format';
import {
  BATAS_PAGI,
  BATAS_SORE,
  jamPagiSah,
  jamSah,
  jamSoreSah,
  tampilJam,
} from '../../lib/jadwal-pengingat';
import { tugasUntukNotifikasi } from '../../lib/pengingat';
import { teksBeranda } from '../../teks/beranda';
import { teksNotifikasiPagi } from '../../teks/jadwal';
import { teksKebun as t } from '../../teks/kebun';
import { teksUmum } from '../../teks/umum';
import { useDataSiklus } from './kerangka-siklus';

const JAM_PAGI = ['05:00', '05:30', '06:00', '06:30', '07:00'];
const JAM_SORE = ['15:00', '16:00', '17:00'];
const TIPE: TipeTugas[] = ['sekali', 'berulang', 'ukur'];
const SENDIRI = 'sendiri';

/**
 * Jam pengingat: pilihan cepat ditambah "Atur sendiri" yang membuka isian jam. Jam di luar pilihan
 * cepat langsung tampil sebagai isian.
 */
function PilihJam({
  label,
  nilai,
  pilihan,
  min,
  maks,
  galat,
  onUbah,
}: {
  label: string;
  nilai: string;
  pilihan: string[];
  min: string;
  maks: string;
  galat: string | null;
  onUbah: (jam: string) => void;
}) {
  const [sendiri, setSendiri] = useState(!pilihan.includes(nilai));
  return (
    <div className="flex flex-col gap-3">
      <PilPilihan
        label={label}
        nilai={sendiri ? SENDIRI : nilai}
        onPilih={(v) => {
          setSendiri(v === SENDIRI);
          if (v !== SENDIRI) onUbah(v);
        }}
        opsi={[
          ...pilihan.map((j) => ({ nilai: j, label: tampilJam(j) })),
          { nilai: SENDIRI, label: t.aturSendiri },
        ]}
        className="flex-wrap"
      />
      {sendiri ? (
        <KolomIsian
          label={t.ketikJam(label)}
          labelTersembunyi
          type="time"
          min={min}
          max={maks}
          step={300}
          value={nilai}
          onChange={(e) => onUbah(e.target.value)}
          galat={galat}
          className="max-w-60"
        />
      ) : galat ? (
        <PesanKolom id={`galat-${label}`} galat={galat} />
      ) : null}
    </div>
  );
}

/** "Setiap hari pukul 14.00", "Setiap Sabtu pukul 08.00", atau "Sabtu, 20 Desember pukul 07.00". */
function ringkasPengingat(x: PengingatPribadi): string {
  const jam = `pukul ${tampilJam(x.jam)}`;
  if (x.ulang === 'harian') return `Setiap hari ${jam}`;
  if (x.ulang === 'mingguan') return `Setiap ${namaHari(x.tanggal)} ${jam}`;
  return `${formatTanggal(x.tanggal)} ${jam}`;
}

function FormPengingatPribadi({
  siklusId,
  hariIni,
  onSelesai,
}: {
  siklusId: string;
  hariIni: string;
  onSelesai: (pesan: string | null) => void;
}) {
  const buat = useBuatPengingatPribadi();
  const [judul, setJudul] = useState('');
  const [catatan, setCatatan] = useState('');
  const [jam, setJam] = useState('07:00');
  const [ulang, setUlang] = useState<UlangPengingat>('sekali');
  const [tanggal, setTanggal] = useState(hariIni);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [galatUmum, setGalatUmum] = useState<string | null>(null);

  async function simpan() {
    const salah: Record<string, string> = {};
    if (!judul.trim()) salah.judul = t.pribadi.galatJudul;
    if (!jamSah(jam)) salah.jam = t.pribadi.galatJam;
    if (!tanggal) salah.tanggal = t.pribadi.galatTanggal;
    setGalat(salah);
    setGalatUmum(null);
    if (Object.keys(salah).length) return;
    try {
      await buat.mutateAsync({
        siklusId,
        judul: judul.trim(),
        catatan: catatan.trim() || null,
        jam,
        ulang,
        tanggal,
      });
      onSelesai(t.pribadi.tersimpan);
    } catch (e) {
      setGalatUmum(adalahGalatApi(e) ? e.message : teksUmum.galatIsi);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-garis bg-embun-pagi p-4">
      <KolomIsian
        label={t.pribadi.judulIsian}
        placeholder={t.pribadi.judulContoh}
        maxLength={80}
        value={judul}
        onChange={(e) => setJudul(e.target.value)}
        galat={galat.judul}
      />
      <KolomIsian
        label={t.pribadi.catatan}
        maxLength={200}
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
      />
      <div className="flex flex-col gap-2">
        <span className="font-medium">{t.pribadi.ulang}</span>
        <PilPilihan
          label={t.pribadi.ulang}
          gaya="segmen"
          nilai={ulang}
          onPilih={setUlang}
          opsi={(['sekali', 'harian', 'mingguan'] as const).map((u) => ({
            nilai: u,
            label: t.pribadi.ulangLabel[u],
          }))}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <KolomIsian
          label={t.pribadi.jam}
          type="time"
          step={300}
          value={jam}
          onChange={(e) => setJam(e.target.value)}
          galat={galat.jam}
        />
        <PilihTanggal
          label={ulang === 'sekali' ? t.pribadi.tanggalSekali : t.pribadi.tanggalMulai}
          nilai={tanggal}
          onChange={setTanggal}
          min={hariIni}
          bisaDihapus={false}
          galat={galat.tanggal}
        />
      </div>
      {galatUmum ? <PesanKolom id="galat-pengingat-pribadi" galat={galatUmum} /> : null}
      <div className="flex flex-wrap gap-3">
        <Tombol disabled={buat.isPending} onClick={() => void simpan()}>
          {buat.isPending ? t.pribadi.menyimpan : t.pribadi.simpan}
        </Tombol>
        <Tombol varian="sekunder" onClick={() => onSelesai(null)}>
          {t.pribadi.batal}
        </Tombol>
      </div>
    </div>
  );
}

/** Pengingat buatan petani untuk siklus ini: daftar, nyala/mati, hapus, dan tambah. */
function KartuPengingatPribadi({ siklusId }: { siklusId: string }) {
  const hariIni = useHariIni();
  const daftarQ = usePengingatPribadi(siklusId);
  const ubah = useUbahPengingatPribadi();
  const hapus = useHapusPengingatPribadi();
  const [membuat, setMembuat] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const daftar = daftarQ.data ?? [];
  return (
    <Kartu judul={t.pribadi.judul} keterangan={t.pribadi.ket} tingkatJudul={2}>
      <div className="flex flex-col gap-4">
        {daftar.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {daftar.map((x) => (
              <li key={x.id} className="flex items-center gap-3 border-b border-garis py-3">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-ikon bg-embun-pagi">
                  <Ikon nama={x.ulang === 'sekali' ? 'lonceng' : 'ulang'} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={x.aktif ? 'font-medium' : 'font-medium text-teks-pendukung'}>
                    {x.judul}
                  </span>
                  <span className="text-keterangan text-teks-pendukung">
                    {x.aktif ? ringkasPengingat(x) : `${t.pribadi.mati} · ${ringkasPengingat(x)}`}
                  </span>
                  {x.catatan ? (
                    <span className="text-keterangan text-teks-pendukung">{x.catatan}</span>
                  ) : null}
                </span>
                <Saklar
                  label={t.pribadi.aktif(x.judul)}
                  aktif={x.aktif}
                  onUbah={(v) => void ubah.mutateAsync({ id: x.id, aktif: v })}
                />
                <button
                  type="button"
                  aria-label={t.pribadi.hapus(x.judul)}
                  title={t.pribadi.hapus(x.judul)}
                  onClick={() => void hapus.mutateAsync(x.id)}
                  className="fokus-cincin grid min-h-sentuh min-w-sentuh flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent text-tomat-teks"
                >
                  <Ikon nama="hapus" />
                </button>
              </li>
            ))}
          </ul>
        ) : daftarQ.data ? (
          <p className="m-0 text-teks-pendukung">{t.pribadi.kosong}</p>
        ) : null}
        {info ? (
          <p role="status" className="m-0 flex items-center gap-2 font-medium text-daun-tua">
            <Ikon nama="centang" ukuran={20} />
            {info}
          </p>
        ) : null}
        {membuat ? (
          <FormPengingatPribadi
            siklusId={siklusId}
            hariIni={hariIni}
            onSelesai={(pesan) => {
              setMembuat(false);
              setInfo(pesan);
            }}
          />
        ) : (
          <Tombol
            varian="sekunder"
            ikon="tambah"
            className="self-start"
            onClick={() => {
              setInfo(null);
              setMembuat(true);
            }}
          >
            {t.pribadi.tambah}
          </Tombol>
        )}
      </div>
    </Kartu>
  );
}

function ContohNotifikasi({
  ikon,
  pengirim,
  jam,
  judul,
  isi,
}: {
  ikon: 'kebun' | 'lonceng';
  pengirim: string;
  jam: string;
  judul: string;
  isi: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-garis bg-putih p-4">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-md bg-daun-tua text-putih">
        <Ikon nama={ikon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex justify-between gap-2 text-keterangan text-teks-pendukung">
          <span className="truncate">{pengirim}</span>
          <span className="tabular-nums">{jam}</span>
        </span>
        <span className="font-semibold">{judul}</span>
        <span className="text-keterangan">{isi}</span>
      </span>
    </div>
  );
}

function FormPengingat({ siklusId, awal }: { siklusId: string; awal: PengaturanPengingat }) {
  const { data: d } = useDataSiklus(siklusId);
  const hariIni = useHariIni();
  const lebar = useLayarLebar();
  const simpan = useUbahPengingat();
  const [p, setP] = useState(awal);
  const [info, setInfo] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatJam, setGalatJam] = useState<{ pagi: string | null; sore: string | null }>({
    pagi: null,
    sore: null,
  });
  const tugas = d?.tugas ?? [];
  const judulTipe = (x: TipeTugas) =>
    [...new Set(tugas.filter((tg) => tg.tipe === x).map((tg) => tg.judul))]
      .join(', ')
      .toLowerCase();
  const isi = tugasUntukNotifikasi(tugas.map(tugasKeDomain), pengaturanKeDomain(p), hariIni);
  const notif = teksNotifikasiPagi(isi);
  const pengirim = t.pengirim(d?.nama ?? '');

  async function kirim() {
    setInfo(null);
    setGalat(null);
    const salahJam = {
      pagi: jamPagiSah(p.jam_pagi) ? null : t.galatJamPagi,
      sore: !p.pengingat_sore || jamSoreSah(p.jam_sore) ? null : t.galatJamSore,
    };
    setGalatJam(salahJam);
    if (salahJam.pagi || salahJam.sore) return;
    try {
      await simpan.mutateAsync({
        siklusId,
        jam_pagi: p.jam_pagi,
        pengingat_sore: p.pengingat_sore,
        jam_sore: p.jam_sore,
        tipe_aktif: p.tipe_aktif,
      });
      setInfo(t.pengaturanTersimpan);
    } catch (e) {
      setGalat(adalahGalatApi(e) ? e.message : teksUmum.galatIsi);
    }
  }

  const waktu = (
    <Kartu judul={t.waktuPengingat} tingkatJudul={2}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="font-medium">{t.jamPagi}</span>
          <PilihJam
            label={t.jamPagi}
            nilai={p.jam_pagi}
            pilihan={JAM_PAGI}
            min={BATAS_PAGI.min}
            maks={BATAS_PAGI.maks}
            galat={galatJam.pagi}
            onUbah={(jam_pagi) => setP((x) => ({ ...x, jam_pagi }))}
          />
          <span className="text-keterangan text-teks-pendukung">{t.jamPagiKet}</span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-garis pt-4">
          <span className="flex flex-col">
            <span className="font-medium">{t.pengingatSore}</span>
            <span className="text-keterangan text-teks-pendukung">
              {t.pengingatSoreKet(tampilJam(p.jam_sore))}
            </span>
          </span>
          <Saklar
            label={t.pengingatSore}
            aktif={p.pengingat_sore}
            onUbah={(v) => setP((x) => ({ ...x, pengingat_sore: v }))}
          />
        </div>
        {p.pengingat_sore ? (
          <div className="flex flex-col gap-2">
            <span className="font-medium">{t.jamSore}</span>
            <PilihJam
              label={t.jamSore}
              nilai={p.jam_sore}
              pilihan={JAM_SORE}
              min={BATAS_SORE.min}
              maks={BATAS_SORE.maks}
              galat={galatJam.sore}
              onUbah={(jam_sore) => setP((x) => ({ ...x, jam_sore }))}
            />
          </div>
        ) : null}
      </div>
    </Kartu>
  );
  const jenis = (
    <Kartu judul={t.jenisDiingatkan} tingkatJudul={2} tanpaIsi>
      <div className="flex flex-col px-4">
        {TIPE.map((x) => {
          const judul = judulTipe(x);
          return (
            <div key={x} className="flex items-center gap-3 border-b border-garis py-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-ikon bg-embun-pagi">
                <IkonTipeTugas tipe={x} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{t.namaTipe[x]}</span>
                <span className="text-keterangan text-teks-pendukung">
                  {judul || t.tidakAdaTipe(t.namaTipe[x])}
                </span>
              </span>
              {judul ? (
                <Saklar
                  label={t.namaTipe[x]}
                  aktif={p.tipe_aktif[x]}
                  onUbah={(v) => setP((s) => ({ ...s, tipe_aktif: { ...s.tipe_aktif, [x]: v } }))}
                />
              ) : null}
            </div>
          );
        })}
        <div className="flex items-center gap-3 py-3">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex flex-wrap items-center gap-2 text-teks-pendukung">
              {t.lewatiHujan}
              <LabelKecil nada="segera">{t.segeraHadir}</LabelKecil>
            </span>
            <span className="text-keterangan text-teks-pendukung">{t.lewatiHujanKet}</span>
          </span>
        </div>
      </div>
    </Kartu>
  );
  const contoh = (
    <div className="flex flex-col gap-3">
      <h2 className="m-0 text-judul-bagian font-semibold">{t.contohPengingat}</h2>
      {notif ? (
        <ContohNotifikasi
          ikon="kebun"
          pengirim={pengirim}
          jam={tampilJam(p.jam_pagi)}
          judul={notif.judul}
          isi={notif.isi}
        />
      ) : (
        <p className="m-0 text-teks-pendukung">{t.tidakAdaPagi}</p>
      )}
      {p.pengingat_sore ? (
        <ContohNotifikasi
          ikon="lonceng"
          pengirim={pengirim}
          jam={tampilJam(p.jam_sore)}
          judul={t.soreJudul}
          isi={t.soreIsi}
        />
      ) : null}
    </div>
  );
  const aksi = (
    <>
      {galat ? <PesanKolom id="galat-pengingat" galat={galat} /> : null}
      {info ? (
        <p role="status" className="m-0 flex items-center gap-2 font-medium text-daun-tua">
          <Ikon nama="centang" ukuran={20} />
          {info}
        </p>
      ) : null}
      <Tombol penuh disabled={simpan.isPending} onClick={() => void kirim()}>
        {simpan.isPending ? t.menyimpan : t.simpanPengaturan}
      </Tombol>
    </>
  );
  return lebar ? (
    <div className="flex items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {waktu}
        {jenis}
        <KartuPengingatPribadi siklusId={siklusId} />
      </div>
      <aside className="sticky top-6 flex w-panel flex-none flex-col gap-4">
        {contoh}
        {aksi}
      </aside>
    </div>
  ) : (
    <>
      {waktu}
      {jenis}
      {contoh}
      {aksi}
      <KartuPengingatPribadi siklusId={siklusId} />
    </>
  );
}

export function HalamanPengingat() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const aktifQ = useDaftarSiklus({ status: 'aktif' });
  const komoditasQ = useKomoditas();
  const lahanQ = useLahan();
  const pengingatQ = usePengingat(id || null);
  const nama = (k: string, l: string) =>
    teksBeranda.namaSiklus(
      komoditasQ.data?.find((x) => x.id === k)?.nama ?? k,
      lahanQ.data?.find((x) => x.id === l)?.nama ?? '',
    );
  return (
    <>
      <div className="flex flex-col gap-3">
        <Link
          to={`/kebun/${encodeURIComponent(id)}/jadwal`}
          className="fokus-cincin -ml-2 inline-flex min-h-sentuh items-center gap-1 self-start rounded-md pl-1 pr-3 font-medium text-daun-tua no-underline"
        >
          <Ikon nama="panah-kiri" ukuran={20} />
          <span>{t.kembaliJadwal}</span>
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-judul-halaman font-semibold">{t.judulPengingat}</h1>
          <p className="m-0 text-keterangan text-teks-pendukung">{t.subPengingat}</p>
        </div>
      </div>
      {(aktifQ.data ?? []).length > 1 ? (
        <div className="flex flex-col gap-2">
          <span className="font-medium">{t.siklus}</span>
          <PilPilihan
            label={t.siklus}
            nilai={id}
            onPilih={(baru) =>
              navigate(`/kebun/${encodeURIComponent(baru)}/pengingat`, { replace: true })
            }
            opsi={(aktifQ.data ?? []).map((s) => ({
              nilai: s.id,
              label: nama(s.komoditas_id, s.lahan_id),
            }))}
            className="lg:flex-wrap"
          />
        </div>
      ) : null}
      {pengingatQ.data ? (
        <FormPengingat key={id} siklusId={id} awal={pengingatQ.data} />
      ) : (
        <p role="status" className="m-0 text-teks-pendukung">
          {teksUmum.memuat}
        </p>
      )}
    </>
  );
}

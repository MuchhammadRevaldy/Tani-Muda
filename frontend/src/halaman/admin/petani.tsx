/**
 * Petani di panel admin (turunan, T4.29, D-03, D-13): daftar petani dengan status akun dan jumlah
 * catatan, lalu halaman satu petani untuk membaca dan menulis catatan serta menonaktifkan sementara
 * (wajib dengan alasan yang dibaca petani) atau mengaktifkan kembali. Permintaan pemulihan akun dari
 * petani yang dinonaktifkan tampil di atas daftar dan diputuskan di halaman petaninya. Tanpa nomor
 * HP dan titik lahan di daftar (D-06).
 */
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adalahGalatApi } from '../../api/galat';
import {
  useDaftarPetaniAdmin,
  usePemulihanMenunggu,
  usePetaniAdmin,
  usePutuskanPemulihan,
  useTulisCatatan,
  useUbahStatusPetani,
} from '../../api/kueri';
import type { JenisCatatanPetani, PermintaanPemulihan, StatusAkun } from '../../api/tipe';
import { Dialog } from '../../komponen/dialog';
import { Ikon } from '../../komponen/ikon';
import { Kartu } from '../../komponen/kartu';
import { KolomIsian, KolomTeks } from '../../komponen/kolom-isian';
import { LabelKecil } from '../../komponen/label-kecil';
import { PilPilihan } from '../../komponen/pilihan';
import { Kepala, Sel, Tabel } from '../../komponen/tabel';
import { Tombol } from '../../komponen/tombol';
import { formatTanggal } from '../../lib/format';
import { teksPanel } from '../../teks/panel';
import { teksUmum } from '../../teks/umum';
import { teksGagalMuat } from '../../teks/galat-api';
import { Memuat } from '../memuat';
import { KerangkaPanelSesi } from '../panel/kerangka-panel-sesi';

const t = teksPanel.admin;
const labelStatus = (s: StatusAkun) => (s === 'aktif' ? t.aktif : t.nonaktif);

function ChipStatusAkun({ status }: { status: StatusAkun }) {
  return status === 'aktif' ? (
    <LabelKecil nada="hijau" ikon="centang">
      {t.aktif}
    </LabelKecil>
  ) : (
    <LabelKecil nada="segera" ikon="peringatan">
      {t.nonaktif}
    </LabelKecil>
  );
}

const PER_HALAMAN = 20;

/** Permintaan pemulihan yang menunggu, di atas daftar petani; tidak tampil bila kosong. */
function DaftarPemulihanMenunggu() {
  const q = usePemulihanMenunggu();
  const daftar = q.data ?? [];
  if (!daftar.length) return null;
  return (
    <Kartu judul={t.pemulihanJudul} keterangan={t.pemulihanKet} tingkatJudul={2}>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {daftar.map((x) => (
          <li
            key={x.id}
            className="flex flex-col gap-2 rounded-md bg-embun-pagi p-3 md:flex-row md:items-center md:justify-between"
          >
            <div className="min-w-0">
              <p className="m-0 font-semibold">{x.nama ?? x.username}</p>
              <p className="m-0 text-teks-pendukung">{x.pesan}</p>
              <p className="m-0 text-keterangan text-teks-pendukung">
                {t.pemulihanDiajukan(formatTanggal(x.dibuat_pada.slice(0, 10)))}
              </p>
            </div>
            <Link
              to={`/admin/petani/${encodeURIComponent(x.pengguna_id)}`}
              aria-label={t.bukaPetani(x.nama ?? x.username)}
              className="fokus-cincin inline-flex min-h-sentuh flex-none items-center gap-1 rounded-sm font-semibold text-daun-tua"
            >
              {t.pemulihanProses}
              <Ikon nama="panah-kanan" ukuran={18} />
            </Link>
          </li>
        ))}
      </ul>
    </Kartu>
  );
}

/** Dialog teks wajib (alasan menonaktifkan atau catatan menolak pemulihan). */
function DialogAlasan({
  terbuka,
  judul,
  keterangan,
  label,
  pesanKosong,
  tombol,
  sedang,
  onTutup,
  onKirim,
}: {
  terbuka: boolean;
  judul: string;
  keterangan: string;
  label: string;
  pesanKosong: string;
  tombol: string;
  sedang: boolean;
  onTutup: () => void;
  onKirim: (isi: string) => Promise<void>;
}) {
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  function tutup() {
    setIsi('');
    setGalat(null);
    onTutup();
  }
  async function kirim() {
    if (!isi.trim()) return setGalat(pesanKosong);
    try {
      await onKirim(isi.trim());
      tutup();
    } catch (e) {
      setGalat(adalahGalatApi(e) ? e.message : teksUmum.galatIsi);
    }
  }
  return (
    <Dialog terbuka={terbuka} onTutup={tutup} judul={judul} keterangan={keterangan}>
      <div className="flex flex-col gap-4">
        <KolomTeks
          label={label}
          value={isi}
          maxLength={300}
          onChange={(e) => {
            setIsi(e.target.value);
            setGalat(null);
          }}
          galat={galat ?? undefined}
        />
        <Tombol penuh disabled={sedang} onClick={() => void kirim()}>
          {sedang ? teksPanel.menyimpan : tombol}
        </Tombol>
      </div>
    </Dialog>
  );
}

/** Permintaan pemulihan terakhir petani ini; tombol keputusan bila masih menunggu. */
function KartuPemulihan({
  pemulihan,
  nama,
  onInfo,
}: {
  pemulihan: PermintaanPemulihan;
  nama: string;
  onInfo: (pesan: string) => void;
}) {
  const putuskan = usePutuskanPemulihan();
  const [tolak, setTolak] = useState(false);
  const menunggu = pemulihan.status === 'menunggu';
  async function setujui() {
    await putuskan.mutateAsync({ id: pemulihan.id, keputusan: 'disetujui' });
    onInfo(t.pemulihanDisetujui(nama));
  }
  return (
    <Kartu judul={t.pemulihanJudul} tingkatJudul={2}>
      <div className="flex flex-col gap-3">
        {menunggu ? (
          <LabelKecil nada="segera" ikon="jam">
            {t.pemulihanStatus.menunggu}
          </LabelKecil>
        ) : (
          <p className="m-0 font-medium">{t.pemulihanStatus[pemulihan.status]}</p>
        )}
        <div>
          <p className="m-0 font-medium">{t.pemulihanPesan}</p>
          <p className="m-0">{pemulihan.pesan}</p>
          <p className="m-0 text-keterangan text-teks-pendukung">
            {t.pemulihanDiajukan(formatTanggal(pemulihan.dibuat_pada.slice(0, 10)))}
          </p>
        </div>
        {pemulihan.catatan_admin ? (
          <p className="m-0 text-teks-pendukung">
            {t.pemulihanCatatanAdmin(pemulihan.catatan_admin)}
          </p>
        ) : null}
        {menunggu ? (
          <div className="flex flex-wrap gap-2">
            <Tombol disabled={putuskan.isPending} onClick={() => void setujui()}>
              {t.pemulihanSetujui}
            </Tombol>
            <Tombol varian="sekunder" onClick={() => setTolak(true)}>
              {t.pemulihanTolak}
            </Tombol>
          </div>
        ) : null}
      </div>
      <DialogAlasan
        terbuka={tolak}
        judul={t.pemulihanTolakJudul(nama)}
        keterangan={t.pemulihanTolakKet}
        label={t.pemulihanCatatan}
        pesanKosong={t.isiCatatanPemulihan}
        tombol={t.pemulihanTolakKirim}
        sedang={putuskan.isPending}
        onTutup={() => setTolak(false)}
        onKirim={async (catatan) => {
          await putuskan.mutateAsync({ id: pemulihan.id, keputusan: 'ditolak', catatan });
          onInfo(t.pemulihanDitolak(nama));
        }}
      />
    </Kartu>
  );
}

export function HalamanDaftarPetaniAdmin() {
  const [cari, setCari] = useState('');
  const [halaman, setHalaman] = useState(1);
  const daftarQ = useDaftarPetaniAdmin({
    cari: cari.trim() || undefined,
    halaman,
    per_halaman: PER_HALAMAN,
  });
  const daftar = daftarQ.data?.data ?? [];
  const meta = daftarQ.data?.meta;
  return (
    <KerangkaPanelSesi judul={t.petaniJudul} keterangan={t.petaniKet}>
      <DaftarPemulihanMenunggu />
      <KolomIsian
        label={t.cariPetani}
        type="search"
        value={cari}
        onChange={(e) => {
          setCari(e.target.value);
          setHalaman(1);
        }}
        className="max-w-dialog"
      />
      {daftarQ.isPending ? (
        <Memuat />
      ) : daftarQ.isError ? (
        <p className="m-0 text-teks-pendukung">{teksGagalMuat(daftarQ.error)}</p>
      ) : !daftar.length ? (
        <p className="m-0 rounded-lg border border-garis bg-putih p-6 text-teks-pendukung">
          {t.petaniKosong}
        </p>
      ) : (
        <Tabel
          label={t.petaniJudul}
          kepala={
            <>
              <Kepala>{t.kolomNama}</Kepala>
              <Kepala>{t.kolomDesa}</Kepala>
              <Kepala>{t.kolomStatus}</Kepala>
              <Kepala className="text-right">{t.kolomCatatan}</Kepala>
              <Kepala className="text-right">{t.kolomSiklus}</Kepala>
            </>
          }
        >
          {daftar.map((p) => (
            <tr key={p.id}>
              <Sel>
                <Link
                  to={`/admin/petani/${encodeURIComponent(p.id)}`}
                  aria-label={t.lihat(p.nama ?? p.id)}
                  className="fokus-cincin inline-flex min-h-sentuh items-center rounded-sm font-semibold text-daun-tua"
                >
                  {p.nama ?? p.id}
                </Link>
              </Sel>
              <Sel>{p.desa ?? '–'}</Sel>
              <Sel>
                <ChipStatusAkun status={p.status_akun} />
              </Sel>
              <Sel className="text-right tabular-nums">{p.jumlah_catatan}</Sel>
              <Sel className="text-right tabular-nums">{p.siklus_aktif}</Sel>
            </tr>
          ))}
        </Tabel>
      )}
      {meta && meta.halaman_terakhir > 1 ? (
        <nav aria-label={t.halamanDaftar} className="flex items-center gap-3">
          <Tombol
            varian="sekunder"
            disabled={meta.halaman <= 1}
            onClick={() => setHalaman(meta.halaman - 1)}
          >
            {t.sebelumnya}
          </Tombol>
          <span className="text-teks-pendukung">
            {t.halamanKe(meta.halaman, meta.halaman_terakhir)}
          </span>
          <Tombol
            varian="sekunder"
            disabled={meta.halaman >= meta.halaman_terakhir}
            onClick={() => setHalaman(meta.halaman + 1)}
          >
            {t.berikutnya}
          </Tombol>
        </nav>
      ) : null}
    </KerangkaPanelSesi>
  );
}

export function HalamanPetaniAdmin() {
  const { id = '' } = useParams();
  const petaniQ = usePetaniAdmin(id);
  const tulis = useTulisCatatan();
  const ubahStatus = useUbahStatusPetani();
  const [jenis, setJenis] = useState<JenisCatatanPetani>('tidak_memberi_kabar');
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [nonaktifkan, setNonaktifkan] = useState(false);

  const p = petaniQ.data;
  const kembali = (
    <Link
      to="/admin/petani"
      className="fokus-cincin -ml-2 inline-flex min-h-sentuh items-center gap-1 self-start rounded-md pl-1 pr-3 font-medium text-daun-tua no-underline"
    >
      <Ikon nama="panah-kiri" ukuran={20} />
      <span>{t.kembaliKeDaftar}</span>
    </Link>
  );
  if (petaniQ.isError)
    return (
      <KerangkaPanelSesi judul={t.petaniJudul}>
        {kembali}
        <p className="m-0 text-teks-pendukung">{teksGagalMuat(petaniQ.error)}</p>
      </KerangkaPanelSesi>
    );
  if (!p)
    return (
      <KerangkaPanelSesi judul={t.petaniJudul}>
        <Memuat />
      </KerangkaPanelSesi>
    );

  async function simpanCatatan() {
    setInfo(null);
    if (!isi.trim()) return setGalat(t.isiCatatanDulu);
    try {
      await tulis.mutateAsync({ petaniId: id, jenis, isi: isi.trim() });
      setIsi('');
      setGalat(null);
    } catch (e) {
      setGalat(adalahGalatApi(e) ? (e.rincian.isi?.[0] ?? e.message) : teksUmum.galatIsi);
    }
  }

  async function gantiStatus(status: StatusAkun, alasan?: string) {
    setInfo(null);
    await ubahStatus.mutateAsync({
      petaniId: id,
      status_akun: status,
      ...(alasan ? { alasan } : {}),
    });
    setInfo(t.statusTersimpan(labelStatus(status)));
  }

  const status = p.pengguna.status_akun;
  const nama = p.pengguna.nama ?? t.petaniJudul;
  return (
    <KerangkaPanelSesi judul={p.pengguna.nama ?? t.petaniJudul}>
      {kembali}
      {info ? (
        <p role="status" className="m-0 flex items-center gap-2 font-medium text-daun-tua">
          <Ikon nama="centang" ukuran={20} />
          {info}
        </p>
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Kartu judul={t.catatanJudul} keterangan={t.catatanKet} tingkatJudul={2}>
            {p.catatan.length ? (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {[...p.catatan]
                  .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
                  .map((c) => (
                    <li key={c.id} className="rounded-md bg-embun-pagi p-3">
                      <p className="m-0 font-semibold">{t.jenisCatatan[c.jenis]}</p>
                      <p className="m-0">{c.isi}</p>
                      <p className="m-0 text-keterangan text-teks-pendukung">
                        {formatTanggal(c.dibuat_pada.slice(0, 10))}
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="m-0 text-teks-pendukung">{t.catatanKosong}</p>
            )}
          </Kartu>
          <Kartu judul={t.tulisCatatan} tingkatJudul={2}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-medium">{t.jenis}</span>
                <PilPilihan
                  label={t.jenis}
                  nilai={jenis}
                  onPilih={setJenis}
                  opsi={[
                    { nilai: 'tidak_memberi_kabar', label: t.jenisCatatan.tidak_memberi_kabar },
                    { nilai: 'lainnya', label: t.jenisCatatan.lainnya },
                  ]}
                />
              </div>
              <KolomTeks
                label={t.isi}
                value={isi}
                onChange={(e) => {
                  setIsi(e.target.value);
                  setGalat(null);
                }}
                galat={galat ?? undefined}
              />
              <Tombol
                className="self-start"
                disabled={tulis.isPending}
                onClick={() => void simpanCatatan()}
              >
                {tulis.isPending ? teksPanel.menyimpan : t.simpanCatatan}
              </Tombol>
            </div>
          </Kartu>
        </div>
        <div className="flex flex-col gap-6">
          <Kartu judul={t.statusJudul} tingkatJudul={2}>
            <div className="flex flex-col gap-3">
              <ChipStatusAkun status={status} />
              <p className="m-0 text-teks-pendukung">{t.statusKet[status]}</p>
              {status !== 'aktif' && p.pengguna.alasan_nonaktif ? (
                <div className="rounded-md bg-embun-pagi p-3">
                  <p className="m-0 font-medium">{t.alasanNonaktifJudul}</p>
                  <p className="m-0">{p.pengguna.alasan_nonaktif}</p>
                </div>
              ) : null}
              <Tombol
                varian="sekunder"
                disabled={ubahStatus.isPending}
                onClick={() => {
                  setInfo(null);
                  if (status === 'aktif') setNonaktifkan(true);
                  else void gantiStatus('aktif');
                }}
              >
                {status === 'aktif' ? t.nonaktifkan : t.aktifkan}
              </Tombol>
            </div>
          </Kartu>
          {p.pemulihan ? (
            <KartuPemulihan pemulihan={p.pemulihan} nama={nama} onInfo={setInfo} />
          ) : null}
        </div>
      </div>
      <DialogAlasan
        terbuka={nonaktifkan}
        judul={t.nonaktifkanJudul(nama)}
        keterangan={t.nonaktifkanKet}
        label={t.alasanNonaktif}
        pesanKosong={t.isiAlasanNonaktif}
        tombol={t.nonaktifkanKirim}
        sedang={ubahStatus.isPending}
        onTutup={() => setNonaktifkan(false)}
        onKirim={(alasan) => gantiStatus('dinonaktifkan_sementara', alasan)}
      />
    </KerangkaPanelSesi>
  );
}

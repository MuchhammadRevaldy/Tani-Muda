/**
 * Beranda petani (papan 03–07, T4.09, PRD P0-06, P0-13, P0-16, P0-29). Data hanya lewat klien API.
 * Siklus yang ditampilkan di kartu dipilih lewat `?siklus=` bila ada lebih dari satu siklus aktif.
 * Petak satu pesanan rutin tampil sebagai satu pil dan satu kelompok tugas (D-40); kartunya
 * menampilkan petak yang paling mendesak, atau yang sudah ditanam dan paling dulu dipanen.
 */
import { useState, lazy, Suspense } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  useDaftarSiklus,
  useKomoditas,
  useLencanaChat,
  useModul,
  usePesananSekitar,
  useRiwayatPengukuran,
  useSiklus,
  useResep,
  useTugas,
  useTugasBanyakSiklus,
  useTugasHariIni,
} from '../api/kueri';
import { tugasKeDomain } from '../api/peta';
import { useSesi, useWaktuLokal } from '../api/sesi';
import { useAdaKabarBaru } from '../api/kabar';
import { useStatusPengingatHp } from '../api/status-pengingat';
import { teksKabar } from '../teks/kabar';
import { KUERI_XL, useLayarLebar } from '../komponen/use-layar-lebar';
import type { Tugas } from '../api/tipe';
import { Avatar } from '../komponen/avatar';
import { useBertahap } from '../komponen/bertahap';
import { Banner } from '../komponen/banner';
import { Ikon } from '../komponen/ikon';
import { Dialog } from '../komponen/dialog';
import { cx } from '../komponen/gabung-kelas';
import { useDesaSaya } from '../komponen/kerangka-sesi';
import { DaftarLangkah } from '../komponen/pelengkap';
import { kelasTombol, Tombol } from '../komponen/tombol';
import {
  hasilUkurTerakhir,
  siklusPalingMendesak,
  tugasBesok,
  tugasHariIni,
  waktuSalam,
  type WaktuSalam,
} from '../lib/beranda';
import { modulTahapBerjalan } from '../lib/belajar';
import { ringkasKartuSiklus } from '../lib/kartu-siklus';
import { statusTugas } from '../lib/jadwal-ubah';
import { KotakSaranHarian } from '../komponen/KotakSaranHarian';
import { WidgetHargaBerita } from '../komponen/WidgetHargaBerita';
import { ringkasanHarian } from '../lib/ringkasan-harian';
import { teksBeranda as t } from '../teks/beranda';
import { teksBelajar } from '../teks/belajar';
import { teksKebun } from '../teks/kebun';
import { teksSesi } from '../teks/sesi';
import { teksUmum } from '../teks/umum';
import { hasilPengukuranKeDomain } from '../api/peta';
import { kelompokkanSiklus, petakTerkini } from '../lib/kelompok-siklus';
import { keKelompok, useNamaSiklus } from './kebun/nama-siklus';
import { BerandaKosong } from './beranda/beranda-kosong';
import { KerangkaKartuMuat } from './memuat';
import { DaftarTugasHariIni, type KelompokTugas } from './beranda/daftar-tugas';
import { KartuSiklus } from './beranda/kartu-siklus';
import { PemilihSiklus, type OpsiKartuSiklus } from './beranda/pemilih-siklus';
import { angkaUkur, KartuHasilUkur, KartuModal, KartuTawaran } from './beranda/kartu-samping';
import { useDaring, useIzinNotifikasi } from './beranda/keadaan-perangkat';

const KartuCuaca = lazy(() =>
  import('./beranda/kartu-cuaca').then((m) => ({ default: m.KartuCuaca })),
);

function Kepala({
  nama,
  waktu,
  tanggal,
  desa,
  lencanaChat = 0,
  tombolBaru = true,
  foto = null,
}: {
  nama: string;
  foto?: string | null;
  waktu: WaktuSalam;
  tanggal: string;
  desa: string | null;
  lencanaChat?: number;
  tombolBaru?: boolean;
}) {
  return (
    <header className="flex items-start justify-between gap-2 pt-1 lg:items-end lg:gap-4 lg:pt-2">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="m-0 text-keterangan text-teks-pendukung">{t.tanggalDesa(tanggal, desa)}</p>
        <h1 className="m-0 text-judul-halaman font-semibold">{t.salam(waktu, nama)}</h1>
      </div>
      <div className="flex flex-none items-center gap-1.5 lg:hidden">
        <TombolKabar />
        <Link
          to="/chat"
          id="tombol-chat-petani-hp"
          aria-label="Chat"
          className="fokus-cincin relative grid h-sentuh w-sentuh flex-none place-items-center rounded-full border border-garis bg-putih text-daun-tua shadow-garis"
        >
          <Ikon nama="chat" ukuran={20} />
          {lencanaChat > 0 ? (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-tanah px-1 text-keterangan font-bold text-putih"
            >
              {lencanaChat > 99 ? '99+' : lencanaChat}
            </span>
          ) : null}
        </Link>
        <Link
          to="/profil"
          aria-label={t.bukaProfil}
          className="fokus-cincin grid h-sentuh w-sentuh flex-none place-items-center rounded-full"
        >
          <Avatar
            nama={nama}
            foto={foto}
            ukuran={44}
            className="border-2 border-putih shadow-garis"
          />
        </Link>
      </div>
      {tombolBaru ? (
        <Link to="/hitung/tanaman" className={kelasTombol('sekunder') + ' hidden lg:inline-flex'}>
          {t.buatSiklusBaru}
        </Link>
      ) : null}
    </header>
  );
}

/** Tombol lonceng menuju halaman Kabar; titik oranye bila ada pembaruan yang belum dibaca. */
function TombolKabar() {
  const baru = useAdaKabarBaru();
  return (
    <Link
      to="/kabar"
      aria-label={baru ? teksKabar.tombolBaru : teksKabar.tombol}
      className="fokus-cincin relative grid h-sentuh w-sentuh flex-none place-items-center rounded-full border border-garis bg-putih text-daun-tua shadow-garis"
    >
      <Ikon nama="lonceng" ukuran={20} />
      {baru ? (
        <span
          aria-hidden="true"
          className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-putih bg-tanah"
        />
      ) : null}
    </Link>
  );
}

export function HalamanBeranda() {
  const navigate = useNavigate();
  const { tanggal: hariIni, jam } = useWaktuLokal();
  const waktu = waktuSalam(jam);
  const { akun } = useSesi();
  const desa = useDesaSaya();
  const daring = useDaring();
  const izin = useIzinNotifikasi();
  const pengingatHp = useStatusPengingatHp();
  // Cuaca, harga berita, dan tawaran pindah tempat antara HP dan desktop tanpa dirender dua kali.
  const tigaKolom = useLayarLebar(KUERI_XL);
  const [caraPengingat, setCaraPengingat] = useState(false);
  const [param, setParam] = useSearchParams();

  const siklusQ = useDaftarSiklus({ status: 'aktif' });
  const rencanaQ = useDaftarSiklus({ status: 'rencana' });
  const komoditasQ = useKomoditas();
  const tugasQ = useTugasHariIni();
  const pesananQ = usePesananSekitar({ per_halaman: 1 });

  const aktif = siklusQ.data ?? [];
  const unit = kelompokkanSiklus(aktif.map(keKelompok));
  const namaSiklus = useNamaSiklus();
  // Tanpa ?siklus=, pilih siklus dengan tugas paling mendesak (D-37); di dalam kelompok petak juga.
  const semuaTugas = useTugasBanyakSiklus(aktif.map((s) => s.id));
  const tugasDomain = (semuaTugas.data ?? [])
    .flat()
    .map((x) => ({ ...tugasKeDomain(x), siklusId: x.siklus_id }));
  const mendesak = (id: string[]) =>
    semuaTugas.data ? siklusPalingMendesak(id, tugasDomain, hariIni) : null;
  const paramSiklus = param.get('siklus');
  const idMendesak = mendesak(aktif.map((s) => s.id));
  const unitDipilih =
    unit.find((u) => u.id === paramSiklus || u.anggota.some((a) => a.id === paramSiklus)) ??
    unit.find((u) => u.anggota.some((a) => a.id === idMendesak)) ??
    (semuaTugas.isPending ? null : (unit[0] ?? null));
  const dipilih = unitDipilih
    ? (unitDipilih.anggota.find((a) => a.id === paramSiklus) ??
      (unitDipilih.kelompok
        ? (unitDipilih.anggota.find(
            (a) =>
              a.id === mendesak(unitDipilih.anggota.map((x) => x.id)) &&
              !!a.tanggal_tanam &&
              a.tanggal_tanam <= hariIni,
          ) ?? petakTerkini(unitDipilih.anggota, hariIni))
        : unitDipilih.anggota[0]) ??
      null)
    : null;
  // Kartu pemilih siklus (AG-17): urutan unit dan pilihan awal tetap seperti di atas (D-37).
  const tugasKartu = (semuaTugas.data ?? []).flat().map((x) => ({
    siklusId: x.siklus_id,
    tipe: x.tipe,
    hst: x.hst,
    tanggal: x.tanggal,
    status: x.status,
  }));
  const opsiKartu: OpsiKartuSiklus[] = unit.map((u) => {
    const pertama = u.anggota[0]!;
    const wakil = u.kelompok ? (petakTerkini(u.anggota, hariIni) ?? pertama) : pertama;
    const umurKomoditas =
      komoditasQ.data?.find((k) => k.id === pertama.komoditas_id)?.umur_panen_hari ?? 0;
    const r = ringkasKartuSiklus(u.anggota, wakil, tugasKartu, umurKomoditas, hariIni);
    const tumbuh = u.anggota.filter((a) => a.tanggal_tanam && a.tanggal_tanam <= hariIni).length;
    return {
      id: u.id,
      nama: namaSiklus.unit(u),
      komoditasId: pertama.komoditas_id,
      judul: namaSiklus.komoditas(pertama.komoditas_id),
      sub: u.kelompok
        ? t.untukPembeli(pertama.kelompok_pesanan?.nama_pembeli ?? '')
        : namaSiklus.lahan(pertama.lahan_id),
      segmen: r.segmen,
      keterangan: u.kelompok
        ? t.ringkasPetak(u.anggota.length, tumbuh)
        : r.hariKe === null
          ? t.belumTanam
          : t.hariKeDari(r.hariKe, r.umurPanen),
      terlambat: r.terlambat,
    };
  });
  const detailQ = useSiklus(dipilih?.id ?? null);
  const tugasSiklusQ = useTugas(dipilih?.id ?? null);
  const resepQ = useResep(dipilih?.resep_id ?? null);
  const ukurQ = useRiwayatPengukuran(dipilih?.id ?? null);
  // P0-06: modul tahap yang sedang berjalan untuk siklus terpilih (D-43).
  const modulQ = useModul(
    dipilih ? { komoditas_id: dipilih.komoditas_id, metode_id: dipilih.metode_id } : null,
  );
  // Ditunggu sampai hari ke-n siklus diketahui, supaya tautan tidak sempat menunjuk modul pertama.
  const modulTahap = detailQ.data
    ? modulTahapBerjalan(
        (modulQ.data ?? []).map((m) => ({ ...m, hstMulai: m.hst_mulai })),
        detailQ.data.hari_ke,
      )
    : null;

  const nama = akun?.pengguna.nama ?? '';

  const jumlahRencana = rencanaQ.data?.length ?? 0;
  const penandaRencana = jumlahRencana ? (
    <Link
      to="/kebun?daftar#rencana"
      className="fokus-cincin inline-flex min-h-sentuh items-center gap-2 self-start rounded-full border-1.5 border-garis-kuat bg-putih px-4 font-medium text-teks no-underline hover:border-daun-tua hover:text-daun-tua"
    >
      <Ikon nama="kalender" ukuran={20} />
      {teksKebun.rencanaBeranda(jumlahRencana)}
      <Ikon nama="panah-kanan" className="panah-geser" ukuran={20} />
    </Link>
  ) : null;
  const chatQ = useLencanaChat({ refetchInterval: 60_000 });
  const nChat = chatQ.data?.belum_dibaca ?? 0;
  const kepala = (
    <Kepala
      nama={nama}
      foto={akun?.pengguna.foto_profil ?? null}
      waktu={waktu}
      tanggal={hariIni}
      desa={desa}
      lencanaChat={nChat}
    />
  );
  const bannerOffline = daring ? null : <Banner jenis="offline">{t.offlineIsi}</Banner>;

  const memuatAwal = siklusQ.isPending || tugasQ.isPending || (unit.length > 0 && !dipilih);
  // Kartu dan baris tugas muncul berurutan hanya saat Beranda pertama dibuka (D-61).
  const bertahap = useBertahap(!memuatAwal && !!detailQ.data);
  if (memuatAwal) {
    return (
      <>
        {kepala}
        <KerangkaKartuMuat />
      </>
    );
  }
  if (siklusQ.isError || tugasQ.isError) {
    return (
      <>
        {kepala}
        <Banner
          jenis="bahaya"
          judul={teksSesi.galatJudul}
          aksi={teksSesi.cobaLagi}
          onAksi={() => {
            void siklusQ.refetch();
            void tugasQ.refetch();
          }}
        >
          {(siklusQ.error ?? tugasQ.error)?.message}
        </Banner>
      </>
    );
  }

  if (!dipilih) {
    return (
      <>
        {bannerOffline}
        <Kepala
          nama={nama}
          foto={akun?.pengguna.foto_profil ?? null}
          waktu={waktu}
          tanggal={hariIni}
          desa={desa}
          lencanaChat={nChat}
          tombolBaru={false}
        />
        {penandaRencana}
        <BerandaKosong />
      </>
    );
  }

  // Tugas hari ini dari semua siklus aktif, dikelompokkan per siklus (urutan siklus seperti daftar).
  const apiPerId = new Map((tugasQ.data ?? []).map((x) => [x.id, x]));
  const tampil = tugasHariIni(
    (tugasQ.data ?? []).map((x) => ({ ...tugasKeDomain(x), siklusId: x.siklus_id })),
    hariIni,
  );
  const kelompok: KelompokTugas[] = unit.map((u) => {
    const id = new Set(u.anggota.map((a) => a.id));
    return {
      siklusId: u.id,
      nama: namaSiklus.unit(u),
      tugas: tampil.filter((x) => id.has(x.siklusId)).map((x) => apiPerId.get(x.id) as Tugas),
      ...(u.kelompok
        ? {
            labelPetak: Object.fromEntries(u.anggota.map((a) => [a.id, namaSiklus.petak(a) ?? ''])),
          }
        : {}),
    };
  });
  const tugasTampil = kelompok.flatMap((k) => k.tugas);

  // Hasil ukur terakhir siklus terpilih untuk pil di baris tugas ukur.
  const terakhir = hasilUkurTerakhir((ukurQ.data ?? []).map(hasilPengukuranKeDomain))[0];
  const hasilUkur: Record<string, string | undefined> = terakhir
    ? {
        [dipilih.id]: t.pilHasil(
          terakhir.besaran,
          angkaUkur(terakhir.nilai),
          t.statusUkur[terakhir.status],
        ),
      }
    : {};

  const tugasSiklus = tugasSiklusQ.data ?? [];
  const besok = tugasBesok(tugasSiklus.map(tugasKeDomain), hariIni);
  const terlambatSiklus = tugasSiklus.find(
    (x) => x.tipe === 'sekali' && statusTugas(x, hariIni).jenis === 'terlambat',
  );
  const besaranUkur = tugasSiklus.find((x) => x.ukur?.length)?.ukur ?? [];
  const tawaran = pesananQ.data?.data[0] ?? null;
  const pengingatMati = izin === 'denied';
  // Push lewat server tersedia tetapi HP ini belum berlangganan: ajak ke pusat notifikasi ([AG-59]).
  const ajakNyalakan =
    !pengingatMati &&
    pengingatHp.server &&
    (pengingatHp.status === 'belum' || pengingatHp.status === 'mati');
  const adaContoh = aktif.some(
    (s) => s.resep_contoh && tugasTampil.some((x) => x.siklus_id === s.id),
  );

  const ringkasan = ringkasanHarian(
    tugasTampil.map((x) => ({
      id: x.id,
      judul: x.judul,
      tanggal: x.tanggal,
      selesai: x.status === 'selesai',
      selesai_pada: null,
      berkas_foto_id: null,
      fase_tanam: null,
    })),
    [],
    null,
    hariIni,
  );

  const kartuCuaca = (
    <Suspense fallback={null}>
      <KartuCuaca />
    </Suspense>
  );
  const namaKomoditasDipilih =
    komoditasQ.data?.find((k) => k.id === dipilih.komoditas_id)?.nama ??
    namaSiklus.komoditas(dipilih.komoditas_id);
  const kartuBerita = (
    <WidgetHargaBerita komoditasId={dipilih.komoditas_id} namaKomoditas={namaKomoditasDipilih} />
  );
  const kartuTawaran = tawaran ? (
    <KartuTawaran
      pesanan={tawaran}
      namaKomoditas={
        komoditasQ.data?.find((k) => k.id === tawaran.komoditas_id)?.nama ?? tawaran.komoditas_id
      }
      utama
    />
  ) : null;

  return (
    <>
      {bannerOffline}
      {kepala}
      {pengingatMati ? (
        <Banner
          judul={t.pengingatMati.judul}
          aksi={t.pengingatMati.aksi}
          onAksi={() => setCaraPengingat(true)}
        >
          {t.pengingatMati.isi(
            tugasTampil.filter((x) => x.status === 'belum').map((x) => x.judul),
            besok?.judul ?? null,
          )}
        </Banner>
      ) : null}
      {ajakNyalakan ? (
        <Banner
          judul={t.pengingatBelumNyala.judul}
          aksi={t.pengingatBelumNyala.aksi}
          onAksi={() => navigate('/profil/notifikasi')}
        >
          {t.pengingatBelumNyala.isi}
        </Banner>
      ) : null}

      <div className="flex flex-col gap-5 xl:grid xl:grid-cols-3 xl:items-start xl:gap-6">
        <div
          className={cx('flex min-w-0 flex-col gap-5 xl:col-span-2', bertahap && 'bertahap-anak')}
        >
          {/* HP dan tablet: cuaca dan harga berita bersebelahan di atas kartu kebun. */}
          {!tigaKolom ? (
            <div className="flex flex-col gap-3">
              <Suspense fallback={null}>
                <KartuCuaca ringkas />
              </Suspense>
              <WidgetHargaBerita
                ringkas
                komoditasId={dipilih.komoditas_id}
                namaKomoditas={namaKomoditasDipilih}
              />
            </div>
          ) : null}
          {unit.length > 1 ? (
            <PemilihSiklus
              opsi={opsiKartu}
              nilai={unitDipilih?.id ?? dipilih.id}
              onPilih={(id) => setParam({ siklus: id }, { replace: true })}
            />
          ) : null}
          {detailQ.data ? (
            <KartuSiklus
              nama={namaSiklus.siklus(dipilih)}
              siklus={detailQ.data}
              tugas={tugasSiklus}
              hariIni={hariIni}
            />
          ) : (
            <KerangkaKartuMuat />
          )}
          {/* HP dan tablet: tawaran tepat di bawah kartu kebun. */}
          {!tigaKolom ? kartuTawaran : null}
          {modulTahap ? (
            <Link
              to={`/belajar/${encodeURIComponent(modulTahap.id)}`}
              className="kartu-interaktif fokus-cincin flex items-center gap-3 rounded-lg border border-garis bg-putih p-4 text-teks no-underline hover:border-daun-tua hover:text-teks"
            >
              <span className="grid h-12 w-12 flex-none place-items-center rounded-md bg-daun-lembut text-daun-tua">
                <Ikon nama="belajar" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-keterangan text-teks-pendukung">
                  {teksBelajar.tahapSekarang}
                </span>
                <span className="font-semibold">
                  {teksBelajar.tontonModul(modulTahap.judul, modulTahap.menit)}
                </span>
              </span>
              <Ikon nama="panah-kanan" className="panah-geser text-teks-pendukung" />
            </Link>
          ) : null}
          {penandaRencana}
          {besok && !pengingatMati ? (
            <Banner
              judul={t.besok(besok.judul)}
              aksi={t.lihatCaranya}
              onAksi={() => navigate(`/tugas/${encodeURIComponent(besok.id)}`)}
            >
              {terlambatSiklus
                ? t.besokIsiTerlambat(terlambatSiklus.judul)
                : (resepQ.data?.tugas.find((rt) => rt.id === besok.resepTugasId)
                    ?.cara_mengerjakan?.[0] ?? t.besokIsi)}
            </Banner>
          ) : null}
          <DaftarTugasHariIni
            kelompok={kelompok}
            hariIni={hariIni}
            hasilUkur={hasilUkur}
            ukurUtama={!tawaran}
            contoh={adaContoh}
            bertahap={bertahap}
          />
          <KotakSaranHarian ringkasan={ringkasan} />
        </div>

        <aside
          className={cx(
            'flex min-w-0 flex-col gap-5 xl:sticky xl:top-6',
            bertahap && 'bertahap-anak',
          )}
        >
          {/* Desktop lebar: cuaca, harga berita, dan tawaran di kolom samping. */}
          {tigaKolom ? (
            <>
              {kartuCuaca}
              {kartuBerita}
              {kartuTawaran}
            </>
          ) : null}
          {ukurQ.data?.length ? (
            <div className="hidden lg:block">
              <KartuHasilUkur
                siklusId={dipilih.id}
                hasil={ukurQ.data}
                besaran={besaranUkur}
                contoh={dipilih.resep_contoh}
              />
            </div>
          ) : null}
          {detailQ.data ? (
            <div className="hidden lg:block">
              <KartuModal nama={namaSiklus.siklus(dipilih)} siklus={detailQ.data} />
            </div>
          ) : null}
        </aside>
      </div>

      <Dialog
        terbuka={caraPengingat}
        onTutup={() => setCaraPengingat(false)}
        judul={t.pengingatMati.caraJudul}
      >
        <div className="flex flex-col gap-4">
          <DaftarLangkah butir={[...t.pengingatMati.cara]} />
          <Tombol penuh onClick={() => setCaraPengingat(false)}>
            {teksUmum.tutup}
          </Tombol>
        </div>
      </Dialog>
    </>
  );
}

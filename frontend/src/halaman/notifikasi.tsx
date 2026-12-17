/**
 * Pusat notifikasi /profil/notifikasi ([AG-19], [AG-59]): status izin notifikasi browser (diizinkan,
 * diblokir dengan petunjuk menyalakannya, atau belum ditanya), langganan web push perangkat ini
 * (nyalakan/matikan), petunjuk memasang ke Layar Utama di iPhone, lalu daftar siklus atau kelompok
 * petak aktif dengan jam pengingat pagi dan sore, masing-masing menuju /kebun/:id/pengingat.
 * Di build demo ada kartu "Coba pengingat" untuk mengirim pengingat contoh saat itu juga.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { useHapusLangganan, useSimpanLangganan } from '../api/kueri';
import { useSumberData } from '../api/penyedia-klien';
import { Banner } from '../komponen/banner';
import { Kartu } from '../komponen/kartu';
import { LabelKecil } from '../komponen/label-kecil';
import { HeaderHalaman } from '../komponen/navigasi';
import { DaftarLangkah } from '../komponen/pelengkap';
import { Tombol } from '../komponen/tombol';
import {
  berhentiBerlangganan,
  berlangganan,
  dukunganPush,
  langgananSaatIni,
  perluPasangKeLayarUtama,
} from '../api/pwa';
import { teksNotifikasi as t } from '../teks/notifikasi';
import { KartuPengingat } from './profil';

// Kartu uji pengingat hanya di build demo; dibuang dari build produksi.
const KartuCobaPengingat =
  import.meta.env.MODE === 'demo' ? lazy(() => import('./notifikasi-demo')) : null;

type Izin = NotificationPermission | 'tidak-didukung';

const bacaIzin = (): Izin =>
  typeof Notification === 'undefined' ? 'tidak-didukung' : Notification.permission;

const KUNCI_VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '';

/**
 * Langganan push perangkat ini. Hanya bila tersambung ke backend (bukan data tiruan), kunci VAPID
 * terpasang, dan peramban mendukung push.
 */
function usePushPerangkat() {
  const sumber = useSumberData();
  const simpan = useSimpanLangganan();
  const hapus = useHapusLangganan();
  const bisa = sumber === 'http' && KUNCI_VAPID !== '' && dukunganPush() === 'didukung';
  const [aktif, setAktif] = useState<boolean | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    if (!bisa) return;
    let batal = false;
    void langgananSaatIni().then((s) => {
      if (!batal) setAktif(s !== null);
    });
    return () => {
      batal = true;
    };
  }, [bisa]);

  async function jalankan(kerja: () => Promise<boolean>) {
    setMemproses(true);
    setGagal(false);
    try {
      setAktif(await kerja());
    } catch {
      setGagal(true);
    } finally {
      setMemproses(false);
    }
  }

  return {
    bisa,
    aktif,
    memproses,
    gagal,
    nyalakan: () =>
      jalankan(async () => {
        await simpan.mutateAsync(await berlangganan(KUNCI_VAPID));
        return true;
      }),
    matikan: () =>
      jalankan(async () => {
        const endpoint = await berhentiBerlangganan();
        if (endpoint) await hapus.mutateAsync(endpoint);
        return false;
      }),
  };
}

function KartuIzin() {
  const [izin, setIzin] = useState<Izin>(bacaIzin);
  const [meminta, setMeminta] = useState(false);
  const push = usePushPerangkat();
  const pasangDulu = perluPasangKeLayarUtama();

  async function minta() {
    setMeminta(true);
    try {
      const hasil = await Notification.requestPermission();
      setIzin(hasil);
      // Izin baru saja diberikan: langsung nyalakan pengingat perangkat ini.
      if (hasil === 'granted' && push.bisa) await push.nyalakan();
    } finally {
      setMeminta(false);
    }
  }

  return (
    <Kartu
      judul={t.izinJudul}
      tingkatJudul={2}
      kanan={
        izin === 'granted' ? (
          <LabelKecil nada="hijau" ikon="centang">
            {t.status.granted}
          </LabelKecil>
        ) : izin === 'denied' ? (
          <LabelKecil nada="garis" ikon="peringatan">
            {t.status.denied}
          </LabelKecil>
        ) : (
          <LabelKecil nada="segera">{t.status[izin]}</LabelKecil>
        )
      }
    >
      <div className="flex flex-col gap-4">
        {pasangDulu ? (
          <>
            <Banner jenis="peringatan" judul={t.pasangDulu.judul}>
              {t.pasangDulu.isi}
            </Banner>
            <DaftarLangkah butir={[...t.pasangDulu.cara]} />
          </>
        ) : izin === 'denied' ? (
          <Banner jenis="bahaya" judul={t.status.denied}>
            {t.isi.denied}
          </Banner>
        ) : izin === 'granted' && push.bisa ? (
          <p className="m-0 text-teks-pendukung">{push.aktif ? t.push.aktif : t.push.belum}</p>
        ) : (
          <p className="m-0 text-teks-pendukung">{t.isi[izin]}</p>
        )}
        {izin === 'denied' && !pasangDulu ? <DaftarLangkah butir={[...t.cara]} /> : null}
        {izin === 'default' && !pasangDulu ? (
          <Tombol
            ikon="lonceng"
            className="self-start"
            disabled={meminta}
            onClick={() => void minta()}
          >
            {meminta ? t.memintaIzin : t.izinkan}
          </Tombol>
        ) : null}
        {izin === 'granted' && push.bisa && push.aktif !== null ? (
          <Tombol
            ikon="lonceng"
            varian={push.aktif ? 'sekunder' : 'utama'}
            className="self-start"
            disabled={push.memproses}
            onClick={() => void (push.aktif ? push.matikan() : push.nyalakan())}
          >
            {push.memproses ? t.push.memproses : push.aktif ? t.push.matikan : t.push.nyalakan}
          </Tombol>
        ) : null}
        {push.gagal ? (
          <p className="m-0 text-tomat-teks" role="alert">
            {t.push.gagal}
          </p>
        ) : null}
      </div>
    </Kartu>
  );
}

export function HalamanNotifikasi() {
  return (
    <>
      <HeaderHalaman
        kembaliKe="/profil"
        labelKembali={t.kembali}
        judul={t.judul}
        keterangan={t.keterangan}
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <KartuIzin />
        <KartuPengingat />
        {KartuCobaPengingat ? (
          <Suspense fallback={null}>
            <KartuCobaPengingat />
          </Suspense>
        ) : null}
      </div>
    </>
  );
}

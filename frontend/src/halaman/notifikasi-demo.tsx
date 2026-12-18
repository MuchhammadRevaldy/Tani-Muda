/**
 * Kartu "Coba pengingat" di /profil/notifikasi, khusus build demo ([AG-59]). Pengingat terjadwal
 * baru dikirim pukul 06.00, jadi peraga bisa mengirim satu pengingat contoh saat itu juga atau
 * 1 menit lagi (sempat menutup layar atau pindah halaman dulu):
 * - tersambung ke backend: lewat web push sungguhan ke semua perangkat akun ini (/demo/kirim-pengingat);
 * - data tiruan: notifikasi lokal lewat service worker berisi tugas hari ini.
 * Modul ini dimuat hanya bila MODE = "demo", sehingga tidak ikut build produksi.
 *
 * Kiriman 1 menit lagi memakai pewaktu di halaman, bukan server: tetap jalan saat berpindah halaman
 * di dalam aplikasi, tetapi aplikasi jangan ditutup penuh dari daftar aplikasi terbaru.
 */
import { useEffect, useState } from 'react';
import { useTugasHariIni } from '../api/kueri';
import { useKontrolPengembangan } from '../api/penyedia-klien';
import { Kartu } from '../komponen/kartu';
import { Tombol } from '../komponen/tombol';
import { tampilkanNotifikasiLokal } from '../api/pwa';

const teks = {
  judul: 'Coba pengingat',
  isi: 'Pengingat terjadwal dikirim tiap pagi pukul 06.00. Untuk peragaan, kirim satu pengingat contoh sekarang.',
  kirim: 'Kirim sekarang',
  kirimNanti: 'Kirim 1 menit lagi',
  batal: 'Batalkan',
  menunggu: (detik: number) =>
    `Pengingat contoh dikirim dalam ${detik} detik. Silakan kunci layar atau pindah halaman, tetapi jangan tutup aplikasinya.`,
  dibatalkan: 'Kiriman 1 menit lagi dibatalkan.',
  mengirim: 'Mengirim…',
  terkirim: (n: number) => `Terkirim ke ${n} perangkat. Notifikasinya muncul dalam beberapa detik.`,
  tanpaPerangkat:
    'Belum ada perangkat yang menyalakan pengingat. Nyalakan dulu di kartu izin di atas.',
  belumSiap:
    'Server belum punya kunci VAPID, jadi push belum bisa dikirim. Lihat docs/pengingat-push.md.',
  lokal: 'Notifikasi contoh ditampilkan di perangkat ini.',
  lokalGagal:
    'Belum bisa menampilkan notifikasi. Izinkan notifikasi dulu, dan buka dari build demo (bukan server pengembangan).',
  gagal: 'Pengingat contoh gagal dikirim. Periksa sambungan ke server, lalu coba lagi.',
  judulContoh: 'Contoh pengingat Tani Muda',
  isiContoh: 'Setiap pagi, tugas kebun hari ini muncul di sini.',
  judulTugas: 'Tugas kebun hari ini',
};

const TUNDA_MS = 60_000;

/**
 * Jadwal kiriman tertunda disimpan di tingkat modul supaya tidak hilang saat kartu dilepas
 * (pindah halaman); kartu yang dipasang lagi membaca sisa waktunya.
 */
let jadwal: { sampai: number; id: number } | null = null;

const sisaDetik = () =>
  jadwal ? Math.max(0, Math.ceil((jadwal.sampai - Date.now()) / 1000)) : null;

export default function KartuCobaPengingat() {
  const kontrol = useKontrolPengembangan();
  const tugas = useTugasHariIni();
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [sisa, setSisa] = useState<number | null>(sisaDetik);

  const menunggu = sisa !== null;

  // Hitung mundur selama ada kiriman tertunda.
  useEffect(() => {
    if (!menunggu) return;
    const id = window.setInterval(() => setSisa(sisaDetik()), 1000);
    return () => window.clearInterval(id);
  }, [menunggu]);

  /** Kirim satu pengingat contoh; mengembalikan pesan hasil untuk ditampilkan. */
  async function kirimContoh(): Promise<string> {
    try {
      if (kontrol?.kirimPengingatContoh) {
        const h = await kontrol.kirimPengingatContoh();
        return !h.siap
          ? teks.belumSiap
          : h.perangkat === 0
            ? teks.tanpaPerangkat
            : teks.terkirim(h.terkirim);
      }
      const belum = (tugas.data ?? []).filter((x) => x.status !== 'selesai').map((x) => x.judul);
      const isi = belum.length
        ? `${belum.slice(0, 2).join(', ')}${belum.length > 2 ? `, dan ${belum.length - 2} lainnya` : ''}.`
        : teks.isiContoh;
      const ok = await tampilkanNotifikasiLokal(
        belum.length ? teks.judulTugas : teks.judulContoh,
        isi,
        '/beranda',
      );
      return ok ? teks.lokal : teks.lokalGagal;
    } catch {
      return teks.gagal;
    }
  }

  async function kirim() {
    setMengirim(true);
    setPesan(null);
    setPesan(await kirimContoh());
    setMengirim(false);
  }

  function kirimNanti() {
    if (jadwal) window.clearTimeout(jadwal.id);
    setPesan(null);
    const id = window.setTimeout(() => {
      jadwal = null;
      setSisa(null);
      void kirimContoh().then(setPesan);
    }, TUNDA_MS);
    jadwal = { sampai: Date.now() + TUNDA_MS, id };
    setSisa(sisaDetik());
  }

  function batal() {
    if (jadwal) window.clearTimeout(jadwal.id);
    jadwal = null;
    setSisa(null);
    setPesan(teks.dibatalkan);
  }

  return (
    <Kartu judul={teks.judul} tingkatJudul={2}>
      <div className="flex flex-col gap-4">
        <p className="m-0 text-teks-pendukung">{teks.isi}</p>
        <div className="flex flex-wrap gap-3">
          <Tombol ikon="lonceng" disabled={mengirim} onClick={() => void kirim()}>
            {mengirim ? teks.mengirim : teks.kirim}
          </Tombol>
          {sisa === null ? (
            <Tombol varian="sekunder" ikon="jam" onClick={kirimNanti}>
              {teks.kirimNanti}
            </Tombol>
          ) : (
            <Tombol varian="sekunder" ikon="silang" onClick={batal}>
              {teks.batal}
            </Tombol>
          )}
        </div>
        {sisa !== null ? (
          <p className="m-0" role="status">
            {teks.menunggu(sisa)}
          </p>
        ) : pesan ? (
          <p className="m-0" role="status">
            {pesan}
          </p>
        ) : null}
      </div>
    </Kartu>
  );
}

/**
 * Kartu "Coba pengingat" di /profil/notifikasi, khusus build demo ([AG-59]). Pengingat terjadwal
 * baru dikirim pukul 06.00, jadi peraga bisa mengirim satu pengingat contoh saat itu juga:
 * - tersambung ke backend: lewat web push sungguhan ke semua perangkat akun ini (/demo/kirim-pengingat);
 * - data tiruan: notifikasi lokal lewat service worker berisi tugas hari ini.
 * Modul ini dimuat hanya bila MODE = "demo", sehingga tidak ikut build produksi.
 */
import { useState } from 'react';
import { useTugasHariIni } from '../api/kueri';
import { useKontrolPengembangan } from '../api/penyedia-klien';
import { Kartu } from '../komponen/kartu';
import { Tombol } from '../komponen/tombol';
import { tampilkanNotifikasiLokal } from '../api/pwa';

const teks = {
  judul: 'Coba pengingat',
  isi: 'Pengingat terjadwal dikirim tiap pagi pukul 06.00. Untuk peragaan, kirim satu pengingat contoh sekarang.',
  kirim: 'Kirim pengingat contoh sekarang',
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

export default function KartuCobaPengingat() {
  const kontrol = useKontrolPengembangan();
  const tugas = useTugasHariIni();
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  async function kirim() {
    setMengirim(true);
    setPesan(null);
    try {
      if (kontrol?.kirimPengingatContoh) {
        const h = await kontrol.kirimPengingatContoh();
        setPesan(
          !h.siap
            ? teks.belumSiap
            : h.perangkat === 0
              ? teks.tanpaPerangkat
              : teks.terkirim(h.terkirim),
        );
        return;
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
      setPesan(ok ? teks.lokal : teks.lokalGagal);
    } catch {
      setPesan(teks.gagal);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <Kartu judul={teks.judul} tingkatJudul={2}>
      <div className="flex flex-col gap-4">
        <p className="m-0 text-teks-pendukung">{teks.isi}</p>
        <Tombol
          ikon="lonceng"
          className="self-start"
          disabled={mengirim}
          onClick={() => void kirim()}
        >
          {mengirim ? teks.mengirim : teks.kirim}
        </Tombol>
        {pesan ? (
          <p className="m-0" role="status">
            {pesan}
          </p>
        ) : null}
      </div>
    </Kartu>
  );
}

/**
 * Peringatan di atas setiap halaman petani bila akunnya dinonaktifkan admin: alasan dari admin,
 * keadaan permintaan pemulihan, dan tombol "Ajukan pemulihan akun" (dialog berisi pesan ke admin).
 * Satu permintaan menunggu sekaligus; setelah ditolak, petani bisa mengajukan lagi.
 */
import { useState } from 'react';
import { adalahGalatApi } from '../api/galat';
import { useAjukanPemulihan, usePemulihanSaya } from '../api/kueri';
import { useSesi } from '../api/sesi';
import { teksUmum } from '../teks/umum';
import { Banner } from './banner';
import { Dialog } from './dialog';
import { KolomTeks } from './kolom-isian';
import { Tombol } from './tombol';

export const teksAkunNonaktif = {
  judul: 'Akunmu dinonaktifkan sementara',
  alasan: (alasan: string) => `Alasan dari admin: ${alasan}`,
  tanpaAlasan: 'Hubungi admin Tani Muda untuk mengetahui alasannya.',
  dampak: 'Kamu tetap bisa membuka kebun, tetapi belum bisa mengambil pesanan baru.',
  menunggu: 'Permintaan pemulihanmu sedang ditinjau admin.',
  ditolak: (catatan: string | null) =>
    catatan
      ? `Permintaan pemulihan sebelumnya ditolak. Catatan admin: ${catatan}`
      : 'Permintaan pemulihan sebelumnya ditolak.',
  ajukan: 'Ajukan pemulihan akun',
  dialogJudul: 'Ajukan pemulihan akun',
  dialogKet:
    'Ceritakan apa yang sudah kamu perbaiki. Admin akan membaca pesanmu lalu memutuskan apakah akunmu diaktifkan kembali.',
  pesan: 'Pesan untuk admin',
  pesanPendek: 'Tulis paling sedikit 10 huruf.',
  kirim: 'Kirim permintaan',
  mengirim: 'Mengirim…',
  terkirim: 'Permintaan pemulihan terkirim. Admin akan meninjaunya.',
} as const;

const t = teksAkunNonaktif;

export function BannerAkunNonaktif() {
  const { akun } = useSesi();
  const nonaktif = akun?.pengguna.status_akun === 'dinonaktifkan_sementara';
  const pemulihanQ = usePemulihanSaya(nonaktif);
  const ajukan = useAjukanPemulihan();
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!akun || !nonaktif) return null;

  const pemulihan = pemulihanQ.data ?? null;
  const menunggu = pemulihan?.status === 'menunggu';
  const alasan = akun.pengguna.alasan_nonaktif;

  function tutup() {
    setPesan('');
    setGalat(null);
    setTerbuka(false);
  }

  async function kirim() {
    if (pesan.trim().length < 10) return setGalat(t.pesanPendek);
    try {
      await ajukan.mutateAsync({ pesan: pesan.trim() });
      tutup();
      setInfo(t.terkirim);
    } catch (e) {
      setGalat(adalahGalatApi(e) ? (e.rincian.pesan?.[0] ?? e.message) : teksUmum.galatIsi);
    }
  }

  const keadaan = menunggu
    ? t.menunggu
    : pemulihan?.status === 'ditolak'
      ? t.ditolak(pemulihan.catatan_admin)
      : t.dampak;

  return (
    <>
      <Banner
        jenis="peringatan"
        judul={t.judul}
        aksi={menunggu || pemulihanQ.isPending ? undefined : t.ajukan}
        onAksi={() => {
          setInfo(null);
          setTerbuka(true);
        }}
        className="rounded-lg"
      >
        {`${alasan ? t.alasan(alasan) : t.tanpaAlasan} ${info ?? keadaan}`}
      </Banner>
      <Dialog terbuka={terbuka} onTutup={tutup} judul={t.dialogJudul} keterangan={t.dialogKet}>
        <div className="flex flex-col gap-4">
          <KolomTeks
            label={t.pesan}
            value={pesan}
            maxLength={500}
            onChange={(e) => {
              setPesan(e.target.value);
              setGalat(null);
            }}
            galat={galat ?? undefined}
          />
          <Tombol penuh disabled={ajukan.isPending} onClick={() => void kirim()}>
            {ajukan.isPending ? t.mengirim : t.kirim}
          </Tombol>
        </div>
      </Dialog>
    </>
  );
}

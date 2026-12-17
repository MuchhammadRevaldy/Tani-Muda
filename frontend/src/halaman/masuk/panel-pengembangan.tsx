/**
 * Panel khusus mode pengembangan dan build demo di halaman Masuk, Daftar, dan Lupa sandi: kode uji
 * OTP (tidak ada email sungguhan di mode ini), sandi akun demo, dan tautan ke pemilih akun demo.
 * Tidak ikut build produksi (D-36).
 */
import { Link } from 'react-router-dom';
import { useKontrolPengembangan } from '../../api/penyedia-klien';
import { teksPengembangan as t } from '../../teks/pengembangan';

export default function PanelPengembangan({
  email,
  jenis,
}: {
  /** Email (masuk, sandi) atau nomor HP (ganti nomor) tujuan kode. */
  email: string | null;
  jenis: 'masuk' | 'sandi' | 'nomor';
}) {
  const kontrol = useKontrolPengembangan();
  if (!kontrol) return null;
  const kode = email
    ? jenis === 'sandi'
      ? kontrol.kodeUjiSandi(email)
      : kontrol.kodeUji(email)
    : null;
  return (
    <aside
      aria-label={t.penanda}
      className="flex flex-col gap-2 rounded-md border-1.5 border-dashed border-garis-kuat bg-putih p-4"
    >
      {kode ? (
        <div className="flex flex-col gap-0.5">
          <p className="m-0 text-judul-bagian font-semibold tabular-nums">{t.kodeUji(kode)}</p>
          <p className="m-0 text-keterangan text-teks-pendukung">{t.kodeUjiKeterangan}</p>
        </div>
      ) : (
        <p className="m-0 text-keterangan text-teks-pendukung">{t.sandiDemo}</p>
      )}
      <Link
        to="/akun-demo"
        className="fokus-cincin -ml-1 inline-flex min-h-sentuh items-center self-start rounded-sm px-1 font-semibold text-daun-tua"
      >
        {t.bukaAkunDemo}
      </Link>
    </aside>
  );
}

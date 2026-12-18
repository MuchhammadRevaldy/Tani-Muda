/**
 * Kerangka bersama halaman Masuk, Daftar, dan Lupa sandi: kolom formulir (HP: tombol kembali +
 * logo; desktop: logo kiri atas) dan panel ilustrasi kanan di desktop. Ditambah isian sandi dengan
 * tombol tampilkan, langkah kode OTP dari email, dan panel kode uji mode pengembangan.
 */
import { lazy, Suspense, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Ikon } from '../../komponen/ikon';
import { IlustrasiMasukHp } from '../../komponen/ilustrasi-hero';
import { IlustrasiSawahPagi } from '../../komponen/ilustrasi-sawah-pagi';
import { KolomIsian, type KolomIsianProps } from '../../komponen/kolom-isian';
import { Logo } from '../../komponen/navigasi';
import { KotakOtp } from '../../komponen/pelengkap';
import { teksMasuk as t } from '../../teks/masuk';

export const PanelPengembangan =
  import.meta.env.DEV || import.meta.env.MODE === 'demo'
    ? lazy(() => import('./panel-pengembangan'))
    : null;

/** Urutan muncul bergiliran elemen halaman (kelas `masuk-bertahap`, jeda 120 ms) [AG-57]. */
export const urutan = (i: number) => ({ '--urutan': i }) as CSSProperties;

export function TataMasuk({
  children,
  kaki,
  kembaliKe = '/',
}: {
  children: ReactNode;
  /** Catatan kecil di bawah kolom formulir (desktop). */
  kaki?: ReactNode;
  kembaliKe?: string;
}) {
  return (
    <div className="flex min-h-layar flex-col bg-embun-pagi text-teks lg:flex-row lg:bg-putih">
      <div className="flex min-w-0 flex-1 flex-col px-4 pb-6 pt-2 lg:px-14 lg:pb-10 lg:pt-8">
        <div className="masuk-bertahap flex items-center justify-between gap-3 lg:hidden">
          <Link
            to={kembaliKe}
            aria-label={t.kembaliKeAwal}
            className="fokus-cincin -ml-3 inline-flex h-sentuh w-sentuh items-center justify-center rounded-md text-daun-tua"
          >
            <Ikon nama="panah-kiri" />
          </Link>
          <Logo />
          <span className="w-9" />
        </div>
        <Link
          to="/"
          className="masuk-bertahap fokus-cincin hidden min-h-sentuh items-center self-start rounded-md no-underline lg:inline-flex"
        >
          <Logo besar />
        </Link>
        <div className="masuk-bertahap lg:hidden" style={urutan(1)}>
          <IlustrasiMasukHp className="mt-3" />
        </div>
        <div className="mt-4 flex flex-1 flex-col lg:mt-0 lg:justify-center lg:py-8">
          <div className="mx-auto flex w-full flex-1 flex-col lg:max-w-dialog lg:flex-none">
            {children}
          </div>
        </div>
        {kaki ? (
          <p className="m-0 hidden text-keterangan text-teks-pendukung lg:block">{kaki}</p>
        ) : null}
      </div>
      {/* Desktop: ilustrasi tetap setinggi layar dan tidak ikut bergulir; hanya kolom formulir
          (mis. Daftar yang panjang) yang bergulir. */}
      <div className="relative hidden min-w-0 flex-1 overflow-hidden bg-daun-lembut lg:sticky lg:top-0 lg:block lg:h-screen lg:self-start">
        <IlustrasiSawahPagi label={t.altIlustrasi} className="absolute inset-0" />
      </div>
    </div>
  );
}

export function JudulMasuk({ judul, sub }: { judul: ReactNode; sub: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 lg:gap-1.5">
      <h1
        className="masuk-bertahap m-0 text-judul-halaman font-semibold lg:text-judul-masuk lg:tracking-rapat"
        style={urutan(1)}
      >
        {judul}
      </h1>
      <p
        className="masuk-bertahap m-0 text-keterangan text-teks-pendukung lg:text-isi"
        style={urutan(2)}
      >
        {sub}
      </p>
    </div>
  );
}

/** Isian sandi dengan kotak centang "Tampilkan sandi" (tanpa ikon mata dari pustaka luar). */
export function KolomSandi(props: Omit<KolomIsianProps, 'type'>) {
  const [tampil, setTampil] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <KolomIsian {...props} type={tampil ? 'text' : 'password'} />
      <label className="flex min-h-sentuh cursor-pointer items-center gap-2 self-start text-keterangan text-teks-pendukung">
        <input
          type="checkbox"
          checked={tampil}
          onChange={(e) => setTampil(e.target.checked)}
          className="fokus-cincin h-5 w-5 flex-none cursor-pointer accent-daun-tua"
        />
        {t.tampilkanSandi}
      </label>
    </div>
  );
}

/** Kotak kode 6 angka dengan kirim ulang dan pesan "kode baru sudah dikirim". */
export function LangkahKode({
  putaran,
  kirimUlangDetik,
  onKode,
  onKirimUlang,
  galat,
  info,
}: {
  /** Ganti nilai untuk mengosongkan kotak kode (kirim ulang). */
  putaran: number;
  kirimUlangDetik: number;
  onKode: (kode: string | null) => void;
  onKirimUlang: () => void;
  galat: string | null;
  info: string | null;
}) {
  return (
    <>
      <KotakOtp
        key={putaran}
        sisaDetikAwal={kirimUlangDetik}
        onUbah={onKode}
        onKirimUlang={onKirimUlang}
        galat={galat ?? undefined}
      />
      {info ? (
        <p
          role="status"
          className="m-0 -mt-2 flex items-center gap-2 text-keterangan text-daun-tua"
        >
          <Ikon nama="centang" ukuran={20} />
          {info}
        </p>
      ) : null}
    </>
  );
}

/** Panel kode uji dan petunjuk akun demo, hanya di mode pengembangan dan build demo. */
export function PanelUji({ email, jenis }: { email: string | null; jenis: 'masuk' | 'sandi' }) {
  if (!PanelPengembangan) return null;
  return (
    <div className="masuk-bertahap" style={urutan(4)}>
      <Suspense fallback={null}>
        <PanelPengembangan email={email} jenis={jenis} />
      </Suspense>
    </div>
  );
}

/**
 * Masuk dengan username atau email dan sandi, lalu kode OTP dari email (akun uji data contoh
 * langsung masuk). Daftar akun di /daftar, lupa sandi di /lupa-sandi. Di mode tiruan dan demo kode
 * OTP tampil di panel Kode uji (D-10).
 */
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adalahGalatApi } from '../api/galat';
import { useKirimUlangOtp, useMasuk, useVerifikasiOtp } from '../api/kueri';
import { useGantiPengguna } from '../api/sesi';
import { KolomIsian } from '../komponen/kolom-isian';
import { Tombol } from '../komponen/tombol';
import { samarkanEmail } from '../lib/akun-masuk';
import { teksMasuk as t } from '../teks/masuk';
import {
  JudulMasuk,
  KolomSandi,
  LangkahKode,
  PanelUji,
  TataMasuk,
  urutan,
} from './masuk/tata-masuk';
import { bacaPeranDariAlamat, simpanPeranAwal } from './peran-awal';

interface Terkirim {
  email: string;
  kirimUlangDetik: number;
  /** Ganti nilai untuk mengosongkan kotak kode (kirim ulang). */
  putaran: number;
}

const kelasTautan =
  'fokus-cincin inline-flex min-h-sentuh items-center rounded-md px-1 font-semibold text-daun-tua';

export function HalamanMasuk() {
  const masukQ = useMasuk();
  const kirimUlang = useKirimUlangOtp();
  const verifikasi = useVerifikasiOtp();
  const gantiPengguna = useGantiPengguna();
  const { search, state } = useLocation();

  // Peran dari tombol halaman depan dibawa sampai pilih peran (T4.32).
  useEffect(() => {
    const peran = bacaPeranDariAlamat(search);
    if (peran) simpanPeranAwal(peran);
  }, [search]);

  const [identitas, setIdentitas] = useState('');
  const [sandi, setSandi] = useState('');
  const [galatIdentitas, setGalatIdentitas] = useState<string | null>(null);
  const [galatSandi, setGalatSandi] = useState<string | null>(null);
  const [terkirim, setTerkirim] = useState<Terkirim | null>(null);
  const [kode, setKode] = useState<string | null>(null);
  const [galatKode, setGalatKode] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    (state as { pesan?: string } | null)?.pesan ?? null,
  );

  async function periksaSandi() {
    setGalatIdentitas(null);
    setGalatSandi(null);
    setInfo(null);
    if (!identitas.trim()) return setGalatIdentitas(t.isiIdentitasDulu);
    if (!sandi) return setGalatSandi(t.isiSandiDulu);
    try {
      const r = await masukQ.mutateAsync({ identitas: identitas.trim(), sandi });
      if (!r.perlu_otp) {
        // Penjaga tamu mengarahkan ke halaman awal peran atau pilih peran.
        await gantiPengguna();
        return;
      }
      setTerkirim({
        email: r.tantangan.email,
        kirimUlangDetik: r.tantangan.kirim_ulang_dalam_detik,
        putaran: 1,
      });
      setKode(null);
    } catch (e) {
      setGalatSandi(adalahGalatApi(e) ? e.message : t.gagalUmum);
    }
  }

  async function kirimKodeLagi() {
    if (!terkirim) return;
    setGalatKode(null);
    setInfo(null);
    try {
      const r = await kirimUlang.mutateAsync({ email: terkirim.email });
      setTerkirim({
        email: r.email,
        kirimUlangDetik: r.kirim_ulang_dalam_detik,
        putaran: terkirim.putaran + 1,
      });
      setKode(null);
      setInfo(t.kodeBaruTerkirim);
    } catch (e) {
      setGalatKode(adalahGalatApi(e) ? e.message : t.gagalUmum);
    }
  }

  async function periksaKode() {
    if (!terkirim) return;
    setGalatKode(null);
    setInfo(null);
    if (!kode) return setGalatKode(t.isiKodeDulu);
    try {
      await verifikasi.mutateAsync({ email: terkirim.email, kode });
      await gantiPengguna();
    } catch (e) {
      setGalatKode(adalahGalatApi(e) ? e.message : t.gagalUmum);
    }
  }

  function kirimForm(e: FormEvent) {
    e.preventDefault();
    if (terkirim) void periksaKode();
    else void periksaSandi();
  }

  const sibuk = masukQ.isPending || verifikasi.isPending;

  return (
    <TataMasuk kaki={t.catatanPembeli}>
      <form onSubmit={kirimForm} noValidate className="flex flex-1 flex-col gap-5">
        {terkirim ? (
          <>
            <JudulMasuk judul={t.judulKode} sub={t.subKode(samarkanEmail(terkirim.email))} />
            <LangkahKode
              putaran={terkirim.putaran}
              kirimUlangDetik={terkirim.kirimUlangDetik}
              onKode={(k) => {
                setKode(k);
                setGalatKode(null);
              }}
              onKirimUlang={() => void kirimKodeLagi()}
              galat={galatKode}
              info={info}
            />
            <button
              type="button"
              onClick={() => {
                setTerkirim(null);
                setKode(null);
                setGalatKode(null);
                setInfo(null);
              }}
              className={`${kelasTautan} -ml-1 self-start border-0 bg-transparent`}
            >
              {t.kembaliKeSandi}
            </button>
          </>
        ) : (
          <>
            <JudulMasuk judul={t.judul} sub={t.sub} />
            {info ? (
              <p role="status" className="m-0 rounded-md bg-daun-lembut px-3 py-2.5 text-daun-tua">
                {info}
              </p>
            ) : null}
            <div className="masuk-bertahap flex flex-col gap-4" style={urutan(3)}>
              <KolomIsian
                label={t.labelIdentitas}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t.contohIdentitas}
                value={identitas}
                onChange={(e) => setIdentitas(e.target.value)}
                galat={galatIdentitas ?? undefined}
              />
              <KolomSandi
                label={t.labelSandi}
                autoComplete="current-password"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                galat={galatSandi ?? undefined}
              />
              <Link to="/lupa-sandi" className={`${kelasTautan} -mt-2 -ml-1 self-start`}>
                {t.lupaSandi}
              </Link>
            </div>
          </>
        )}

        <PanelUji email={terkirim?.email ?? null} jenis="masuk" />

        <div className="flex-1 lg:hidden" />
        <div className="flex flex-col gap-3">
          <Tombol type="submit" penuh disabled={sibuk} className="masuk-bertahap" style={urutan(5)}>
            {terkirim
              ? verifikasi.isPending
                ? t.memeriksa
                : t.verifikasi
              : masukQ.isPending
                ? t.memeriksaSandi
                : t.masuk}
          </Tombol>
          {terkirim ? null : (
            <p className="masuk-bertahap m-0 text-center lg:text-left" style={urutan(6)}>
              {t.belumPunyaAkun}{' '}
              <Link to={`/daftar${search}`} className={kelasTautan}>
                {t.daftar}
              </Link>
            </p>
          )}
          <p
            className="masuk-bertahap m-0 text-center text-keterangan text-teks-pendukung lg:text-left"
            style={urutan(6)}
          >
            {t.aturan.awal}
            <Link to="/aturan-pakai" className="underline underline-offset-3">
              {t.aturan.tautan}
            </Link>
            {t.aturan.akhir}
          </p>
        </div>
      </form>
    </TataMasuk>
  );
}

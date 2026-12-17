/**
 * Daftar akun: username, email, nomor HP, sandi, dan persetujuan kebijakan privasi (D-30). Setelah
 * akun dibuat, kode OTP dikirim ke email; kode yang cocok memastikan email lalu langsung masuk ke
 * pilih peran.
 */
import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adalahGalatApi } from '../api/galat';
import { useDaftar, useKirimUlangOtp, useVerifikasiOtp } from '../api/kueri';
import { useGantiPengguna } from '../api/sesi';
import { Dialog } from '../komponen/dialog';
import { Ikon } from '../komponen/ikon';
import { KolomIsian } from '../komponen/kolom-isian';
import { LabelKecil } from '../komponen/label-kecil';
import { Tombol } from '../komponen/tombol';
import {
  normalisasiEmail,
  normalisasiUsername,
  periksaSandi,
  samarkanEmail,
} from '../lib/akun-masuk';
import { normalisasiNomorHp } from '../lib/nomor-hp';
import { teksGalat } from '../teks/galat';
import { teksUntukGalat } from '../teks/galat-api';
import { teksDaftar as d, teksMasuk as t } from '../teks/masuk';
import { teksPrivasi } from '../teks/privasi';
import {
  JudulMasuk,
  KolomSandi,
  LangkahKode,
  PanelUji,
  TataMasuk,
  urutan,
} from './masuk/tata-masuk';

type Kolom = 'username' | 'email' | 'nomor_hp' | 'sandi' | 'ulangi' | 'setuju_privasi';

const kelasTautan =
  'fokus-cincin inline-flex min-h-sentuh items-center rounded-md px-1 font-semibold text-daun-tua';

export function HalamanDaftar() {
  const daftar = useDaftar();
  const kirimUlang = useKirimUlangOtp();
  const verifikasi = useVerifikasiOtp();
  const gantiPengguna = useGantiPengguna();
  const { search } = useLocation();

  const [isi, setIsi] = useState({ username: '', email: '', nomor_hp: '', sandi: '', ulangi: '' });
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState<Partial<Record<Kolom | 'umum', string>>>({});
  const [bacaPrivasi, setBacaPrivasi] = useState(false);
  const [terkirim, setTerkirim] = useState<{
    email: string;
    kirimUlangDetik: number;
    putaran: number;
  } | null>(null);
  const [kode, setKode] = useState<string | null>(null);
  const [galatKode, setGalatKode] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const ubah = (k: keyof typeof isi) => (e: { target: { value: string } }) => {
    setIsi((x) => ({ ...x, [k]: e.target.value }));
    setGalat((g) => ({ ...g, [k]: undefined, umum: undefined }));
  };

  async function buatAkun() {
    const salah: typeof galat = {};
    const u = normalisasiUsername(isi.username);
    const e = normalisasiEmail(isi.email);
    const n = normalisasiNomorHp(isi.nomor_hp);
    const s = periksaSandi(isi.sandi);
    if (!u.ok) salah.username = teksGalat[u.galat];
    if (!e.ok) salah.email = teksGalat[e.galat];
    if (!n.ok) salah.nomor_hp = teksGalat[n.galat];
    if (!s.ok) salah.sandi = teksGalat[s.galat];
    else if (isi.ulangi !== isi.sandi) salah.ulangi = teksGalat.SANDI_TIDAK_SAMA;
    if (!setuju) salah.setuju_privasi = teksUntukGalat('PRIVASI_WAJIB');
    setGalat(salah);
    if (Object.keys(salah).length) return;
    try {
      const r = await daftar.mutateAsync({
        username: isi.username,
        email: isi.email,
        nomor_hp: isi.nomor_hp,
        sandi: isi.sandi,
        setuju_privasi: true,
      });
      setTerkirim({ email: r.email, kirimUlangDetik: r.kirim_ulang_dalam_detik, putaran: 1 });
    } catch (x) {
      if (!adalahGalatApi(x)) return setGalat({ umum: t.gagalUmum });
      const perKolom = Object.fromEntries(
        Object.entries(x.rincian).map(([k, v]) => [k, v[0] ?? x.message]),
      ) as typeof galat;
      const kolomGalat: Partial<Record<string, Kolom>> = {
        USERNAME_DIPAKAI: 'username',
        EMAIL_DIPAKAI: 'email',
        NOMOR_SUDAH_DIPAKAI: 'nomor_hp',
      };
      const kolom = kolomGalat[x.kode];
      setGalat(
        Object.keys(perKolom).length
          ? perKolom
          : kolom
            ? { [kolom]: x.message }
            : { umum: x.message },
      );
    }
  }

  async function kirimKodeLagi() {
    if (!terkirim) return;
    setGalatKode(null);
    setInfo(null);
    try {
      const r = await kirimUlang.mutateAsync({ email: terkirim.email });
      setTerkirim({
        ...terkirim,
        kirimUlangDetik: r.kirim_ulang_dalam_detik,
        putaran: terkirim.putaran + 1,
      });
      setKode(null);
      setInfo(t.kodeBaruTerkirim);
    } catch (x) {
      setGalatKode(adalahGalatApi(x) ? x.message : t.gagalUmum);
    }
  }

  async function periksaKode() {
    if (!terkirim) return;
    setGalatKode(null);
    if (!kode) return setGalatKode(t.isiKodeDulu);
    try {
      await verifikasi.mutateAsync({ email: terkirim.email, kode });
      await gantiPengguna();
    } catch (x) {
      setGalatKode(adalahGalatApi(x) ? x.message : t.gagalUmum);
    }
  }

  function kirimForm(e: FormEvent) {
    e.preventDefault();
    if (terkirim) void periksaKode();
    else void buatAkun();
  }

  return (
    <TataMasuk kembaliKe={`/masuk${search}`}>
      <form onSubmit={kirimForm} noValidate className="flex flex-1 flex-col gap-5">
        {terkirim ? (
          <>
            <JudulMasuk judul={d.judulKode} sub={t.subKode(samarkanEmail(terkirim.email))} />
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
          </>
        ) : (
          <>
            <JudulMasuk judul={d.judul} sub={d.sub} />
            <div className="masuk-bertahap flex flex-col gap-4" style={urutan(3)}>
              <KolomIsian
                label={d.labelUsername}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={isi.username}
                onChange={ubah('username')}
                bantuan={d.bantuanUsername}
                galat={galat.username}
              />
              <KolomIsian
                label={d.labelEmail}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={d.contohEmail}
                value={isi.email}
                onChange={ubah('email')}
                galat={galat.email}
              />
              <KolomIsian
                label={d.labelNomor}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={d.contohNomor}
                value={isi.nomor_hp}
                onChange={ubah('nomor_hp')}
                bantuan={d.bantuanNomor}
                galat={galat.nomor_hp}
              />
              <KolomSandi
                label={d.labelSandi}
                autoComplete="new-password"
                value={isi.sandi}
                onChange={ubah('sandi')}
                bantuan={d.bantuanSandi}
                galat={galat.sandi}
              />
              <KolomIsian
                label={d.labelUlangiSandi}
                type="password"
                autoComplete="new-password"
                value={isi.ulangi}
                onChange={ubah('ulangi')}
                galat={galat.ulangi}
              />
              <div className="flex flex-col gap-1">
                <label className="flex min-h-sentuh cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={setuju}
                    onChange={(e) => {
                      setSetuju(e.target.checked);
                      setGalat((g) => ({ ...g, setuju_privasi: undefined }));
                    }}
                    aria-invalid={galat.setuju_privasi ? true : undefined}
                    className="fokus-cincin h-6 w-6 flex-none cursor-pointer accent-daun-tua"
                  />
                  <span className="font-medium">{t.privasi.centang}</span>
                </label>
                {galat.setuju_privasi ? (
                  <p
                    role="alert"
                    className="m-0 flex items-start gap-2 text-keterangan font-medium text-tomat-teks"
                  >
                    <Ikon nama="peringatan" ukuran={20} className="mt-px" />
                    <span>{galat.setuju_privasi}</span>
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setBacaPrivasi(true)}
                  className={`${kelasTautan} -ml-1 self-start border-0 bg-transparent underline underline-offset-3`}
                >
                  {t.privasi.baca}
                </button>
              </div>
              {galat.umum ? (
                <p role="alert" className="m-0 font-medium text-tomat-teks">
                  {galat.umum}
                </p>
              ) : null}
            </div>
          </>
        )}

        <PanelUji email={terkirim?.email ?? null} jenis="masuk" />

        <div className="flex-1 lg:hidden" />
        <div className="flex flex-col gap-3">
          <Tombol type="submit" penuh disabled={daftar.isPending || verifikasi.isPending}>
            {terkirim
              ? verifikasi.isPending
                ? t.memeriksa
                : t.verifikasi
              : daftar.isPending
                ? d.mendaftar
                : d.daftar}
          </Tombol>
          {terkirim ? null : (
            <p className="m-0 text-center lg:text-left">
              {d.sudahPunyaAkun}{' '}
              <Link to={`/masuk${search}`} className={kelasTautan}>
                {d.keMasuk}
              </Link>
            </p>
          )}
        </div>
      </form>

      <Dialog
        terbuka={bacaPrivasi}
        onTutup={() => setBacaPrivasi(false)}
        judul={teksPrivasi.judul}
        keterangan={teksPrivasi.pengantar}
      >
        <div className="flex flex-col gap-3">
          <LabelKecil nada="contoh" className="self-start">
            {teksPrivasi.labelDraf}
          </LabelKecil>
          <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
            {teksPrivasi.butir.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </Dialog>
    </TataMasuk>
  );
}

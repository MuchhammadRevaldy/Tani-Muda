/**
 * Lupa sandi: email → kode OTP ke email → sandi baru. Jawaban server sama walau email tidak
 * terdaftar, jadi halaman selalu lanjut ke langkah kode. Setelah tersimpan, kembali ke Masuk.
 */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adalahGalatApi } from '../api/galat';
import { useAturUlangSandi, useLupaSandi } from '../api/kueri';
import { KolomIsian } from '../komponen/kolom-isian';
import { Tombol } from '../komponen/tombol';
import { normalisasiEmail, periksaSandi, samarkanEmail } from '../lib/akun-masuk';
import { teksGalat } from '../teks/galat';
import { teksLupaSandi as l, teksMasuk as t } from '../teks/masuk';
import {
  JudulMasuk,
  KolomSandi,
  LangkahKode,
  PanelUji,
  TataMasuk,
  urutan,
} from './masuk/tata-masuk';

export function HalamanLupaSandi() {
  const lupa = useLupaSandi();
  const aturUlang = useAturUlangSandi();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [galatEmail, setGalatEmail] = useState<string | null>(null);
  const [terkirim, setTerkirim] = useState<{
    email: string;
    kirimUlangDetik: number;
    putaran: number;
  } | null>(null);
  const [kode, setKode] = useState<string | null>(null);
  const [galatKode, setGalatKode] = useState<string | null>(null);
  const [sandi, setSandi] = useState('');
  const [galatSandi, setGalatSandi] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function kirimKode(ulang = false) {
    setGalatEmail(null);
    setGalatKode(null);
    setInfo(null);
    const e = normalisasiEmail(terkirim?.email ?? email);
    if (!e.ok) return setGalatEmail(teksGalat[e.galat]);
    try {
      const r = await lupa.mutateAsync({ email: e.nilai });
      setTerkirim((x) => ({
        email: r.email,
        kirimUlangDetik: r.kirim_ulang_dalam_detik,
        putaran: (x?.putaran ?? 0) + 1,
      }));
      setKode(null);
      if (ulang) setInfo(t.kodeBaruTerkirim);
    } catch (x) {
      const pesan = adalahGalatApi(x) ? x.message : t.gagalUmum;
      if (ulang) setGalatKode(pesan);
      else setGalatEmail(pesan);
    }
  }

  async function simpan() {
    if (!terkirim) return;
    setGalatKode(null);
    setGalatSandi(null);
    if (!kode) return setGalatKode(t.isiKodeDulu);
    const s = periksaSandi(sandi);
    if (!s.ok) return setGalatSandi(teksGalat[s.galat]);
    try {
      await aturUlang.mutateAsync({ email: terkirim.email, kode, sandi_baru: sandi });
      navigate('/masuk', { replace: true, state: { pesan: l.berhasil } });
    } catch (x) {
      if (adalahGalatApi(x) && x.rincian.sandi_baru)
        return setGalatSandi(x.rincian.sandi_baru[0] ?? x.message);
      setGalatKode(adalahGalatApi(x) ? x.message : t.gagalUmum);
    }
  }

  function kirimForm(e: FormEvent) {
    e.preventDefault();
    if (terkirim) void simpan();
    else void kirimKode();
  }

  return (
    <TataMasuk kembaliKe="/masuk">
      <form onSubmit={kirimForm} noValidate className="flex flex-1 flex-col gap-5">
        {terkirim ? (
          <>
            <JudulMasuk
              judul={l.judulSandiBaru}
              sub={l.subSandiBaru(samarkanEmail(terkirim.email))}
            />
            <LangkahKode
              putaran={terkirim.putaran}
              kirimUlangDetik={terkirim.kirimUlangDetik}
              onKode={(k) => {
                setKode(k);
                setGalatKode(null);
              }}
              onKirimUlang={() => void kirimKode(true)}
              galat={galatKode}
              info={info}
            />
            <KolomSandi
              label={l.labelSandiBaru}
              autoComplete="new-password"
              value={sandi}
              onChange={(e) => {
                setSandi(e.target.value);
                setGalatSandi(null);
              }}
              galat={galatSandi ?? undefined}
            />
          </>
        ) : (
          <>
            <JudulMasuk judul={l.judul} sub={l.sub} />
            <div className="masuk-bertahap" style={urutan(3)}>
              <KolomIsian
                label={l.labelEmail}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                galat={galatEmail ?? undefined}
              />
            </div>
          </>
        )}

        <PanelUji email={terkirim?.email ?? null} jenis="sandi" />

        <div className="flex-1 lg:hidden" />
        <div className="flex flex-col gap-3">
          <Tombol type="submit" penuh disabled={lupa.isPending || aturUlang.isPending}>
            {terkirim
              ? aturUlang.isPending
                ? l.menyimpan
                : l.simpan
              : lupa.isPending
                ? l.mengirim
                : l.kirimKode}
          </Tombol>
          <Link
            to="/masuk"
            className="fokus-cincin inline-flex min-h-sentuh items-center justify-center rounded-md font-semibold text-daun-tua lg:justify-start"
          >
            {l.keMasuk}
          </Link>
        </div>
      </form>
    </TataMasuk>
  );
}

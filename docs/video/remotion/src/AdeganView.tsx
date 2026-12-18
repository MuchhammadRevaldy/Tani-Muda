import React, { useMemo } from 'react';
import { Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimasiNotifikasiPwa } from './komponen/AnimasiNotifikasiPwa';
import { KeteranganBawah, KotakPengganti, Langkah, Sorotan } from './komponen/Antarmuka';
import { BingkaiHp, BingkaiLaptop, hitungPlaybackRate, PutarFootage } from './komponen/BingkaiPerangkat';
import { IkonGaris } from './komponen/IkonGaris';
import { jejakKeTitikFokus, Kamera } from './komponen/Kamera';
import { DefinisiAdegan, NAMA_TIM, persenKeKotakLayar } from './storyboard';
import { DataJejakFootage, HURUF_OUTFIT, Kotak, LEBAR_VIDEO, TINGGI_VIDEO, TitikFokus, WARNA } from './tema';

export interface PetaAsetTersedia {
  berkasPublik: Record<string, boolean>;
  jejakFootage: Record<string, DataJejakFootage>;
}

interface AdeganProps {
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}

function formatAngkaIndonesia(nilai: number, desimal = 2): string {
  return nilai.toFixed(desimal).replace('.', ',');
}

export const AdeganView: React.FC<AdeganProps> = ({ adegan, asetTersedia }) => {
  switch (adegan.tataLetak) {
    case 'pembuka':
      return <AdeganPembuka />;
    case 'angka':
      return <AdeganAngka />;
    case 'masalah':
      return <AdeganMasalah adegan={adegan} />;
    case 'solusi':
      return <AdeganSolusi adegan={adegan} />;
    case 'laptop-tunggal':
      return <AdeganLaptopTunggal adegan={adegan} asetTersedia={asetTersedia} />;
    case 'hp-tunggal':
      return <AdeganHpTunggal adegan={adegan} asetTersedia={asetTersedia} />;
    case 'masuk-otp-tiga-babak':
      return <AdeganMasukOtp adegan={adegan} asetTersedia={asetTersedia} />;
    case 'beranda-label':
      return <AdeganBerandaLabel adegan={adegan} asetTersedia={asetTersedia} />;
    case 'pesan-sebelum-tanam':
      return <AdeganPesanSebelumTanam adegan={adegan} asetTersedia={asetTersedia} />;
    case 'pwa-tiga-babak':
      return <AdeganPwaTigaBabak adegan={adegan} asetTersedia={asetTersedia} />;
    case 'admin-ganda':
      return <AdeganAdminGanda adegan={adegan} asetTersedia={asetTersedia} />;
    case 'teknologi':
      return <AdeganTeknologi adegan={adegan} />;
    case 'penutup':
      return <AdeganPenutup />;
  }
};

// ---------------------------------------------------------------- S01 Pembuka

const AdeganPembuka: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const skalaLogo = spring({
    frame,
    fps,
    config: { damping: 16, mass: 0.9, stiffness: 110 },
  });
  const munculSub = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 200, mass: 0.9 },
  });
  const munculTema = spring({
    frame: Math.max(0, frame - 30),
    fps,
    config: { damping: 200, mass: 0.9 },
  });

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        background: `radial-gradient(circle at 50% 42%, #1C2736 0%, ${WARNA.latarGelap} 72%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: HURUF_OUTFIT,
        color: WARNA.putih,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${skalaLogo.toFixed(4)})`,
        }}
      >
        <div
          style={{
            width: 148,
            height: 148,
            borderRadius: 38,
            background: 'rgba(134, 194, 50, 0.12)',
            border: '2px solid rgba(134, 194, 50, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 24px 64px rgba(134, 194, 50, 0.22)',
            marginBottom: 26,
          }}
        >
          <Img src={staticFile('logo/logo-tanda.svg')} style={{ width: 104, height: 104 }} />
        </div>
        <div
          style={{
            fontSize: 82,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
          }}
        >
          Tani Muda
        </div>
      </div>

      <div
        style={{
          marginTop: 26,
          padding: '10px 26px',
          borderRadius: 9999,
          background: 'rgba(134, 194, 50, 0.16)',
          border: `1.5px solid ${WARNA.limau}`,
          color: WARNA.limau,
          fontSize: 24,
          fontWeight: 600,
          opacity: munculSub,
          transform: `translateY(${((1 - munculSub) * 14).toFixed(2)}px)`,
        }}
      >
        Techcomfest 2027 · Web Application
      </div>

      <div
        style={{
          marginTop: 18,
          fontSize: 22,
          fontWeight: 400,
          color: '#B8C4D4',
          letterSpacing: '0.01em',
          opacity: munculTema,
          transform: `translateY(${((1 - munculTema) * 12).toFixed(2)}px)`,
        }}
      >
        Dive into the Ultimate Tech Core of Digital Innovation
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- S02 Angka 21,93%

const AdeganAngka: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Count-up selesai sekitar detik ke-4.5 ketika narator mengucapkan "21,93%"
  const progresHitung = interpolate(frame, [10, Math.round(4.4 * fps)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const terhalus = 1 - Math.pow(1 - progresHitung, 3);
  const angka = 21.93 * terhalus;

  const zoomPelan = interpolate(frame, [0, durationInFrames], [1.0, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const munculTeks = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 200, mass: 0.9 },
  });

  const tx = (LEBAR_VIDEO * (1 - zoomPelan)) / 2;
  const ty = (TINGGI_VIDEO * (1 - zoomPelan)) / 2;

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        overflow: 'hidden',
        background: WARNA.latarTerang,
        fontFamily: HURUF_OUTFIT,
      }}
    >
      <div
        style={{
          width: LEBAR_VIDEO,
          height: TINGGI_VIDEO,
          transformOrigin: '0 0',
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${zoomPelan.toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${WARNA.latarTerang} 75%)`,
        }}
      >
        <div
          style={{
            padding: '8px 22px',
            borderRadius: 9999,
            background: 'rgba(242, 127, 61, 0.14)',
            color: WARNA.oranye,
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 18,
          }}
        >
          Regenerasi Petani Indonesia
        </div>

        <div
          style={{
            fontSize: 212,
            fontWeight: 700,
            lineHeight: 1,
            color: WARNA.hijauGelap,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatAngkaIndonesia(angka, 2)}
          <span style={{ color: WARNA.oranye }}>%</span>
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 44,
            fontWeight: 600,
            color: WARNA.teks,
            opacity: munculTeks,
            transform: `translateY(${((1 - munculTeks) * 14).toFixed(2)}px)`,
          }}
        >
          petani di Indonesia berusia 19–39 tahun
        </div>

        <div
          style={{
            marginTop: 18,
            padding: '8px 20px',
            borderRadius: 9999,
            background: WARNA.putih,
            border: '1.5px solid rgba(46, 53, 71, 0.12)',
            fontSize: 22,
            fontWeight: 500,
            color: WARNA.teksPendukung,
            opacity: munculTeks,
          }}
        >
          Sumber: Sensus Pertanian 2023, BPS
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- S03 Empat Masalah

const AdeganMasalah: React.FC<{ adegan: DefinisiAdegan }> = ({ adegan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const kartu = adegan.kontenKhusus?.kartuMasalah ?? [];

  const munculJudul = spring({ frame, fps, config: { damping: 200, mass: 0.9 } });

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        background: WARNA.latarTerang,
        fontFamily: HURUF_OUTFIT,
        padding: '74px 110px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          marginBottom: 42,
          opacity: munculJudul,
          transform: `translateY(${((1 - munculJudul) * 14).toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '7px 18px',
            borderRadius: 9999,
            background: 'rgba(242, 127, 61, 0.15)',
            color: WARNA.oranye,
            fontWeight: 700,
            fontSize: 20,
            marginBottom: 12,
          }}
        >
          Mengapa Petani Muda Makin Sedikit?
        </div>
        <div style={{ fontSize: 56, fontWeight: 700, color: WARNA.teks, letterSpacing: '-0.02em' }}>
          Empat ketidakpastian yang dihadapi pemula
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 28,
        }}
      >
        {kartu.map((item, idx) => {
          const fMulai = Math.round(item.tMuncul * fps);
          const p =
            frame < fMulai
              ? 0
              : spring({
                  frame: frame - fMulai,
                  fps,
                  config: { damping: 20, mass: 0.85 },
                });
          return (
            <div
              key={item.judul}
              style={{
                background: WARNA.putih,
                borderRadius: 24,
                padding: '32px 34px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 24,
                border: '1.5px solid rgba(46, 53, 71, 0.08)',
                boxShadow: '0 16px 38px rgba(31, 42, 18, 0.07)',
                opacity: p,
                transform: `translateY(${((1 - p) * 24).toFixed(2)}px) scale(${(0.96 + 0.04 * p).toFixed(3)})`,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: idx % 2 === 0 ? 'rgba(134, 194, 50, 0.16)' : 'rgba(242, 127, 61, 0.15)',
                  color: idx % 2 === 0 ? WARNA.hijauGelap : WARNA.oranye,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IkonGaris nama={item.ikon} ukuran={34} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: WARNA.teks,
                    marginBottom: 8,
                  }}
                >
                  {item.judul}
                </div>
                <div
                  style={{
                    fontSize: 23,
                    fontWeight: 400,
                    color: WARNA.teksPendukung,
                    lineHeight: 1.4,
                  }}
                >
                  {item.kalimat}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- S04 Solusi

const AdeganSolusi: React.FC<{ adegan: DefinisiAdegan }> = ({ adegan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const langkah = adegan.kontenKhusus?.langkahSolusi ?? [];

  const munculTagline = spring({ frame, fps, config: { damping: 200, mass: 0.9 } });
  const munculLencana = spring({
    frame: Math.max(0, frame - Math.round(6.8 * fps)),
    fps,
    config: { damping: 22, mass: 0.85 },
  });

  // Empat langkah menyala berurutan saat narator menyebut "belajar, hitung, rawat, dan jual" (dtk 3.1 .. 6.2)
  const waktuLangkah = [2.8, 3.8, 4.7, 5.6];

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        background: `radial-gradient(circle at 50% 35%, #243316 0%, ${WARNA.latarGelap} 76%)`,
        fontFamily: HURUF_OUTFIT,
        color: WARNA.putih,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 96px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          marginBottom: 24,
          opacity: munculTagline,
        }}
      >
        <Img src={staticFile('logo/logo-tanda.svg')} style={{ width: 48, height: 48 }} />
        <span style={{ fontSize: 30, fontWeight: 700, color: WARNA.limau }}>Tani Muda</span>
      </div>

      <div
        style={{
          fontSize: 68,
          fontWeight: 700,
          textAlign: 'center',
          letterSpacing: '-0.025em',
          lineHeight: 1.14,
          maxWidth: 1320,
          opacity: munculTagline,
          transform: `translateY(${((1 - munculTagline) * 18).toFixed(2)}px)`,
        }}
      >
        “Bertani itu bisa untung, asal direncanakan.”
      </div>

      {/* Empat langkah Belajar -> Hitung -> Rawat -> Jual */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          marginTop: 58,
        }}
      >
        {langkah.map((l, i) => {
          const fM = Math.round((waktuLangkah[i] ?? 2.8 + i * 0.9) * fps);
          const aktif = frame >= fM;
          const p =
            frame < fM
              ? 0.25
              : 0.25 +
                0.75 *
                  spring({
                    frame: frame - fM,
                    fps,
                    config: { damping: 18, mass: 0.8 },
                  });
          return (
            <React.Fragment key={l.nama}>
              <div
                style={{
                  width: 280,
                  borderRadius: 24,
                  padding: '28px 24px',
                  background: aktif ? WARNA.kartuGelap : 'rgba(26, 34, 48, 0.5)',
                  border: `2px solid ${aktif ? WARNA.limau : 'rgba(255,255,255,0.12)'}`,
                  boxShadow: aktif ? '0 18px 40px rgba(134, 194, 50, 0.22)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  opacity: p,
                  transform: `scale(${(0.92 + 0.08 * p).toFixed(3)})`,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 20,
                    background: aktif ? WARNA.limau : 'rgba(255,255,255,0.08)',
                    color: aktif ? WARNA.hijauGelap : WARNA.putih,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IkonGaris nama={l.ikon} ukuran={32} />
                </div>
                <div style={{ fontSize: 32, fontWeight: 700 }}>{l.nama}</div>
              </div>
              {i < langkah.length - 1 ? (
                <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
                  <path
                    d="M4 12h26M22 5l8 7-8 7"
                    stroke={frame >= Math.round((waktuLangkah[i + 1] ?? 4) * fps) ? WARNA.limau : '#4B5563'}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      {/* Lencana Sub-Tema 2 & SDG 8 */}
      <div
        style={{
          marginTop: 54,
          padding: '14px 32px',
          borderRadius: 9999,
          background: 'rgba(134, 194, 50, 0.16)',
          border: `1.5px solid ${WARNA.limau}`,
          color: '#E7F3D4',
          fontSize: 24,
          fontWeight: 600,
          opacity: munculLencana,
          transform: `translateY(${((1 - munculLencana) * 16).toFixed(2)}px)`,
        }}
      >
        Sub-Tema 2 · Economy &amp; Digital Empowerment · SDG 8
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- S05 & S13 Laptop Tunggal

const AdeganLaptopTunggal: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const durasiAdeganDtk = durationInFrames / fps;

  const lebarLayar = 1184;
  const tinggiBilah = 40;
  const bezel = 12;
  const tinggiKonten = Math.round(lebarLayar * (10 / 16)); // 740
  const posBingkaiX = 636;
  const posBingkaiY = 54;

  const kotakKontenDiLayar: Kotak = useMemo(
    () => ({
      x: posBingkaiX + bezel,
      y: posBingkaiY + bezel + tinggiBilah,
      w: lebarLayar,
      h: tinggiKonten,
    }),
    [],
  );

  const daftarPotongan = adegan.aset.potongan ?? [];

  const titikFokus = useMemo(() => {
    const semua: TitikFokus[] = [];
    for (const pot of daftarPotongan) {
      const jejak = asetTersedia.jejakFootage[pot.idFootage];
      if (!jejak) continue;
      const tMulai = pot.tMulaiAdegan ?? 0;
      const tAkhir = pot.tAkhirAdegan ?? durasiAdeganDtk;
      const durasiSegmen = Math.max(0.5, tAkhir - tMulai);
      const mulaiFootage = pot.mulaiDariDetik ?? 0;
      const sisa = Math.max(0.5, jejak.durasi - mulaiFootage);
      const rate = pot.playbackRate ?? hitungPlaybackRate(sisa, durasiSegmen);

      semua.push(
        ...jejakKeTitikFokus(jejak, kotakKontenDiLayar, {
          playbackRate: rate,
          mulaiDariDetikFootage: mulaiFootage,
          offsetDetikAdegan: tMulai,
          batasAkhirDetikAdegan: tAkhir,
          skalaMaks: adegan.efekKamera.skalaMaks,
        }),
      );
    }
    return semua;
  }, [adegan.efekKamera.skalaMaks, asetTersedia.jejakFootage, daftarPotongan, durasiAdeganDtk, kotakKontenDiLayar]);

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <LatarTerangDekorasi kode={adegan.id} subjudul={adegan.judul} />
        <BingkaiLaptop
          lebarLayar={lebarLayar}
          tinggiBilah={tinggiBilah}
          style={{ position: 'absolute', left: posBingkaiX, top: posBingkaiY }}
        >
          {daftarPotongan.map((pot, idx) => {
            const tMulai = pot.tMulaiAdegan ?? 0;
            const tAkhir = pot.tAkhirAdegan ?? durasiAdeganDtk;
            const fMulai = Math.round(tMulai * fps);
            const fDurasi = Math.max(1, Math.round((tAkhir - tMulai) * fps));
            const berkas = `${pot.idFootage}.mp4`;
            const jejak = asetTersedia.jejakFootage[pot.idFootage];
            return (
              <Sequence key={`${pot.idFootage}-${idx}`} from={fMulai} durationInFrames={fDurasi}>
                <PutarFootage
                  berkasFootage={berkas}
                  adaBerkas={Boolean(asetTersedia.berkasPublik[`footage/${berkas}`])}
                  durasiFootageDtk={jejak?.durasi ?? 15}
                  durasiSegmenDtk={tAkhir - tMulai}
                  mulaiDariDetik={pot.mulaiDariDetik ?? 0}
                  playbackRatePaksa={pot.playbackRate}
                  idPengganti={adegan.id}
                  judulPengganti={adegan.judul}
                />
              </Sequence>
            );
          })}
        </BingkaiLaptop>
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S07, S09, S10, S11, S14, S16 HP Tunggal

const AdeganHpTunggal: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const durasiAdeganDtk = durationInFrames / fps;

  const tinggiLayar = 845;
  const lebarLayar = Math.round(tinggiLayar * (9 / 19.5)); // 390
  const bezel = 14;
  const posX = 1060;
  const posY = 96;

  const kotakHpDiLayar: Kotak = useMemo(
    () => ({
      x: posX + bezel,
      y: posY + bezel,
      w: lebarLayar,
      h: tinggiLayar,
    }),
    [lebarLayar],
  );

  const daftarPotongan = adegan.aset.potongan ?? [];

  const titikFokus = useMemo(() => {
    const semua: TitikFokus[] = [];
    for (const pot of daftarPotongan) {
      const jejak = asetTersedia.jejakFootage[pot.idFootage];
      if (!jejak) continue;
      const tMulai = pot.tMulaiAdegan ?? 0;
      const tAkhir = pot.tAkhirAdegan ?? durasiAdeganDtk;
      const durasiSegmen = Math.max(0.5, tAkhir - tMulai);
      const mulaiFootage = pot.mulaiDariDetik ?? 0;
      const sisa = Math.max(0.5, jejak.durasi - mulaiFootage);
      const rate = pot.playbackRate ?? hitungPlaybackRate(sisa, durasiSegmen);

      semua.push(
        ...jejakKeTitikFokus(jejak, kotakHpDiLayar, {
          playbackRate: rate,
          mulaiDariDetikFootage: mulaiFootage,
          offsetDetikAdegan: tMulai,
          batasAkhirDetikAdegan: tAkhir,
          skalaMaks: adegan.efekKamera.skalaMaks,
        }),
      );
    }
    return semua;
  }, [adegan.efekKamera.skalaMaks, asetTersedia.jejakFootage, daftarPotongan, durasiAdeganDtk, kotakHpDiLayar]);

  const sorotan = adegan.efekKamera.sorotanAwal;
  const kotakSorotan = sorotan ? persenKeKotakLayar(kotakHpDiLayar, sorotan.persenLayar) : null;

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <LatarTerangDekorasi kode={adegan.id} subjudul={adegan.judul} />
        <BingkaiHp tinggiLayar={tinggiLayar} style={{ position: 'absolute', left: posX, top: posY }}>
          {daftarPotongan.map((pot, idx) => {
            const tMulai = pot.tMulaiAdegan ?? 0;
            const tAkhir = pot.tAkhirAdegan ?? durasiAdeganDtk;
            const fMulai = Math.round(tMulai * fps);
            const fDurasi = Math.max(1, Math.round((tAkhir - tMulai) * fps));
            const berkas = `${pot.idFootage}.mp4`;
            const jejak = asetTersedia.jejakFootage[pot.idFootage];
            return (
              <Sequence key={`${pot.idFootage}-${idx}`} from={fMulai} durationInFrames={fDurasi}>
                <PutarFootage
                  berkasFootage={berkas}
                  adaBerkas={Boolean(asetTersedia.berkasPublik[`footage/${berkas}`])}
                  durasiFootageDtk={jejak?.durasi ?? 15}
                  durasiSegmenDtk={tAkhir - tMulai}
                  mulaiDariDetik={pot.mulaiDariDetik ?? 0}
                  playbackRatePaksa={pot.playbackRate}
                  idPengganti={adegan.id}
                  judulPengganti={adegan.judul}
                />
              </Sequence>
            );
          })}
        </BingkaiHp>

        {sorotan && kotakSorotan ? (
          <Sorotan
            kotak={kotakSorotan}
            label={sorotan.label}
            mulaiDetik={sorotan.tMulai}
            selesaiDetik={sorotan.tSelesai}
          />
        ) : null}
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S06 Masuk & OTP Tiga Babak

const AdeganMasukOtp: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const durasiDtk = durationInFrames / fps;

  const tBabakB = 3.6;
  const tBabakC = 10.6;
  const fBabakB = Math.round(tBabakB * fps);
  const fBabakC = Math.round(tBabakC * fps);

  const tinggiLayar = 845;
  const lebarLayar = Math.round(tinggiLayar * (9 / 19.5)); // 390
  const bezel = 14;
  const posX = 1060;
  const posY = 96;

  const kotakHpDiLayar: Kotak = useMemo(
    () => ({
      x: posX + bezel,
      y: posY + bezel,
      w: lebarLayar,
      h: tinggiLayar,
    }),
    [lebarLayar],
  );

  // Transisi geser halus ke BingkaiHp kedua (email-otp.png) lalu kembali ke daftar-otp
  const masukEmail =
    frame < fBabakB
      ? 0
      : spring({
          frame: frame - fBabakB,
          fps,
          config: { damping: 24, mass: 0.85 },
        });
  const kembaliAplikasi =
    frame < fBabakC
      ? 0
      : spring({
          frame: frame - fBabakC,
          fps,
          config: { damping: 24, mass: 0.85 },
        });

  const pEmailAktif = Math.max(0, Math.min(1, masukEmail - kembaliAplikasi));

  const daftarPotongan = adegan.aset.potongan ?? [];

  const titikFokus = useMemo(() => {
    const semua: TitikFokus[] = [];
    // Fokus footage daftar-otp pada babak (a) dan babak (c)
    for (const pot of daftarPotongan) {
      const jejak = asetTersedia.jejakFootage[pot.idFootage];
      if (!jejak) continue;
      const tM = pot.tMulaiAdegan ?? 0;
      const tA = pot.tAkhirAdegan ?? durasiDtk;
      const rate = pot.playbackRate ?? 1.35;
      const titikPot = jejakKeTitikFokus(jejak, kotakHpDiLayar, {
        playbackRate: rate,
        mulaiDariDetikFootage: pot.mulaiDariDetik ?? 0,
        offsetDetikAdegan: tM,
        batasAkhirDetikAdegan: tA,
      });
      for (const tp of titikPot) {
        // Pada babak c saat 6 angka OTP diketik, naikkan skala zoom menjadi 2.2 sesuai spesifikasi
        const adalahOtp = tp.label?.toLowerCase().includes('otp');
        semua.push({
          ...tp,
          skala: adalahOtp ? 2.2 : tp.skala,
        });
      }
    }
    // Fokus manual pada babak (b) gambar email-otp.png (judul email y 13-16% -> kode 459258 y 44-48%)
    for (const fm of adegan.efekKamera.fokusManual ?? []) {
      semua.push({
        t: fm.t,
        selesai: fm.selesai,
        kotak: persenKeKotakLayar(kotakHpDiLayar, fm.persen),
        skala: fm.skala,
        label: fm.label,
      });
    }
    return semua.sort((a, b) => a.t - b.t);
  }, [adegan.efekKamera.fokusManual, asetTersedia.jejakFootage, daftarPotongan, durasiDtk, kotakHpDiLayar]);

  const adaGambarEmail = Boolean(asetTersedia.berkasPublik['gambar/email-otp.png']);
  const kotakKodeEmail = persenKeKotakLayar(kotakHpDiLayar, { x: 4.5, y: 44, w: 38, h: 5.5 });

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <LatarTerangDekorasi kode={adegan.id} subjudul={adegan.judul} />

        {/* BingkaiHp 1: Footage daftar-otp (babak a dan babak c) — tidak tampil berdampingan dengan email */}
        <div
          style={{
            position: 'absolute',
            left: posX,
            top: posY,
            transform: `translateX(${(-pEmailAktif * 940).toFixed(1)}px)`,
            opacity: interpolate(pEmailAktif, [0, 0.45], [1, 0], { extrapolateRight: 'clamp' }),
          }}
        >
          <BingkaiHp tinggiLayar={tinggiLayar}>
            {daftarPotongan.map((pot, idx) => {
              const tM = pot.tMulaiAdegan ?? 0;
              const tA = pot.tAkhirAdegan ?? durasiDtk;
              const fM = Math.round(tM * fps);
              const fD = Math.max(1, Math.round((tA - tM) * fps));
              const jejak = asetTersedia.jejakFootage[pot.idFootage];
              return (
                <Sequence key={`otp-${idx}`} from={fM} durationInFrames={fD}>
                  <PutarFootage
                    berkasFootage={`${pot.idFootage}.mp4`}
                    adaBerkas={Boolean(asetTersedia.berkasPublik[`footage/${pot.idFootage}.mp4`])}
                    durasiFootageDtk={jejak?.durasi ?? 52}
                    durasiSegmenDtk={tA - tM}
                    mulaiDariDetik={pot.mulaiDariDetik ?? 0}
                    playbackRatePaksa={pot.playbackRate}
                    idPengganti={adegan.id}
                    judulPengganti={adegan.judul}
                  />
                </Sequence>
              );
            })}
          </BingkaiHp>
        </div>

        {/* BingkaiHp 2: Gambar email-otp.png (babak b saja) */}
        <div
          style={{
            position: 'absolute',
            left: posX,
            top: posY,
            transform: `translateX(${((1 - pEmailAktif) * 940).toFixed(1)}px)`,
            opacity: interpolate(pEmailAktif, [0.55, 1], [0, 1], { extrapolateLeft: 'clamp' }),
          }}
        >
          <BingkaiHp tinggiLayar={tinggiLayar}>
            {adaGambarEmail ? (
              <Img
                src={staticFile('gambar/email-otp.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <KotakPengganti id="S06" judul="Email Kode OTP" gelap />
            )}
          </BingkaiHp>
        </div>

        <Sorotan
          kotak={kotakKodeEmail}
          label="Kode dikirim ke email"
          mulaiDetik={6.4}
          selesaiDetik={10.3}
        />
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S08 Beranda + 4 Label Garis

const AdeganBerandaLabel: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const durasiDtk = durationInFrames / fps;

  const tinggiLayar = 845;
  const lebarLayar = Math.round(tinggiLayar * (9 / 19.5)); // 390
  const bezel = 14;
  const posX = 830;
  const posY = 96;

  const kotakHpDiLayar: Kotak = useMemo(
    () => ({
      x: posX + bezel,
      y: posY + bezel,
      w: lebarLayar,
      h: tinggiLayar,
    }),
    [lebarLayar],
  );

  const jejak = asetTersedia.jejakFootage['beranda'];
  const rate = hitungPlaybackRate(jejak?.durasi ?? 15.4, durasiDtk);

  const titikFokus = useMemo(
    () =>
      jejakKeTitikFokus(jejak, kotakHpDiLayar, {
        playbackRate: rate,
        skalaMaks: 1.55,
      }),
    [jejak, kotakHpDiLayar, rate],
  );

  const daftarLabel = adegan.kontenKhusus?.labelBeranda ?? [];
  const xTepiKananHp = posX + bezel * 2 + lebarLayar;
  const xKartuLabel = 1368;

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <LatarTerangDekorasi kode={adegan.id} subjudul={adegan.judul} />

        <BingkaiHp tinggiLayar={tinggiLayar} style={{ position: 'absolute', left: posX, top: posY }}>
          <PutarFootage
            berkasFootage="beranda.mp4"
            adaBerkas={Boolean(asetTersedia.berkasPublik['footage/beranda.mp4'])}
            durasiFootageDtk={jejak?.durasi ?? 15.4}
            durasiSegmenDtk={durasiDtk}
            idPengganti={adegan.id}
            judulPengganti={adegan.judul}
          />
        </BingkaiHp>

        {/* Empat label beruntun di sisi kanan yang tersambung garis tipis ke area footage */}
        <svg
          width={LEBAR_VIDEO}
          height={TINGGI_VIDEO}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 20 }}
        >
          {daftarLabel.map((lb, idx) => {
            const fM = Math.round(lb.tMuncul * fps);
            const p =
              frame < fM
                ? 0
                : spring({ frame: frame - fM, fps, config: { damping: 22, mass: 0.85 } });
            if (p <= 0.01) return null;
            const yLabel = 210 + idx * 142;
            const yTargetHp = kotakHpDiLayar.y + (lb.yPersenHp / 100) * kotakHpDiLayar.h;
            const xTitikHp = xTepiKananHp - 8;
            return (
              <g key={lb.nama} opacity={p}>
                <circle cx={xTitikHp} cy={yTargetHp} r={6} fill={WARNA.limau} />
                <path
                  d={`M ${xTitikHp} ${yTargetHp} C ${xTitikHp + 60} ${yTargetHp}, ${xKartuLabel - 60} ${yLabel}, ${xKartuLabel} ${yLabel}`}
                  fill="none"
                  stroke={WARNA.limau}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              </g>
            );
          })}
        </svg>

        {daftarLabel.map((lb, idx) => {
          const fM = Math.round(lb.tMuncul * fps);
          const p =
            frame < fM
              ? 0
              : spring({ frame: frame - fM, fps, config: { damping: 22, mass: 0.85 } });
          const yLabel = 210 + idx * 142;
          return (
            <div
              key={lb.nama}
              style={{
                position: 'absolute',
                left: xKartuLabel,
                top: yLabel - 28,
                padding: '14px 24px',
                borderRadius: 9999,
                background: WARNA.putih,
                border: `2px solid ${WARNA.limau}`,
                boxShadow: '0 10px 26px rgba(31, 42, 18, 0.12)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: HURUF_OUTFIT,
                fontSize: 23,
                fontWeight: 700,
                color: WARNA.teks,
                opacity: p,
                transform: `translateX(${((1 - p) * 20).toFixed(2)}px)`,
                zIndex: 22,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: WARNA.limau,
                }}
              />
              <span>{lb.nama}</span>
            </div>
          );
        })}
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S12 Pesan Sebelum Tanam (Laptop + HP + Langkah)

const AdeganPesanSebelumTanam: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const durasiDtk = durationInFrames / fps;
  const dtk = frame / fps;

  const tPetani = 11.2;
  const tKiriman = 17.0;

  // Indeks langkah aktif (0..4) diselaraskan dengan suara narator
  const indeksLangkah =
    dtk < 6.4 ? 0 : dtk < tPetani ? 1 : dtk < tKiriman ? 2 : dtk < 22.0 ? 3 : 4;
  const hpAktif = dtk >= tPetani && dtk < tKiriman;
  const laptopAktif = !hpAktif;

  const lebarLaptop = 1040;
  const tinggiBilah = 38;
  const bezelLaptop = 12;
  const tinggiLaptop = Math.round(lebarLaptop * (10 / 16)); // 650
  const xLaptop = 96;
  const yLaptop = 132;

  const tinggiHp = 720;
  const lebarHp = Math.round(tinggiHp * (9 / 19.5)); // 332
  const bezelHp = Math.max(8, Math.round(14 * (tinggiHp / 845)));
  const xHp = 1350;
  const yHp = 126;

  const kotakLaptop: Kotak = useMemo(
    () => ({
      x: xLaptop + bezelLaptop,
      y: yLaptop + bezelLaptop + tinggiBilah,
      w: lebarLaptop,
      h: tinggiLaptop,
    }),
    [tinggiLaptop],
  );
  const kotakHp: Kotak = useMemo(
    () => ({
      x: xHp + bezelHp,
      y: yHp + bezelHp,
      w: lebarHp,
      h: tinggiHp,
    }),
    [bezelHp, lebarHp],
  );

  const potongan = adegan.aset.potongan ?? [];

  const titikFokus = useMemo(() => {
    const semua: TitikFokus[] = [];
    for (const pot of potongan) {
      const jejak = asetTersedia.jejakFootage[pot.idFootage];
      if (!jejak) continue;
      const tM = pot.tMulaiAdegan ?? 0;
      const tA = pot.tAkhirAdegan ?? durasiDtk;
      const targetKotak = jejak.jenis === 'hp' ? kotakHp : kotakLaptop;
      semua.push(
        ...jejakKeTitikFokus(jejak, targetKotak, {
          playbackRate: pot.playbackRate ?? 1.35,
          mulaiDariDetikFootage: pot.mulaiDariDetik ?? 0,
          offsetDetikAdegan: tM,
          batasAkhirDetikAdegan: tA,
          skalaMaks: 1.65,
        }),
      );
    }
    return semua;
  }, [asetTersedia.jejakFootage, durasiDtk, kotakHp, kotakLaptop, potongan]);

  const fPetani = Math.round(tPetani * fps);
  const fKiriman = Math.round(tKiriman * fps);

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <div
          style={{
            width: LEBAR_VIDEO,
            height: TINGGI_VIDEO,
            background: WARNA.latarTerang,
            position: 'relative',
          }}
        >
          {/* Diagram Langkah di atas */}
          <div
            style={{
              position: 'absolute',
              top: 34,
              left: 60,
              right: 60,
              zIndex: 25,
            }}
          >
            <Langkah
              daftar={adegan.kontenKhusus?.langkahPesan ?? []}
              indeksAktif={indeksLangkah}
            />
          </div>

          {/* BingkaiLaptop kiri (pembeli: pembeli-pesan lalu kiriman-cair) */}
          <BingkaiLaptop
            lebarLayar={lebarLaptop}
            tinggiBilah={tinggiBilah}
            redup={!laptopAktif}
            style={{ position: 'absolute', left: xLaptop, top: yLaptop }}
          >
            <Sequence from={0} durationInFrames={fKiriman}>
              <PutarFootage
                berkasFootage="pembeli-pesan.mp4"
                adaBerkas={Boolean(asetTersedia.berkasPublik['footage/pembeli-pesan.mp4'])}
                durasiFootageDtk={asetTersedia.jejakFootage['pembeli-pesan']?.durasi ?? 20}
                durasiSegmenDtk={tPetani}
                mulaiDariDetik={3.4}
                playbackRatePaksa={1.4}
                idPengganti="S12-A"
                judulPengganti="Pembeli Memesan"
              />
            </Sequence>
            <Sequence from={fKiriman} durationInFrames={Math.max(1, durationInFrames - fKiriman)}>
              <PutarFootage
                berkasFootage="kiriman-cair.mp4"
                adaBerkas={Boolean(asetTersedia.berkasPublik['footage/kiriman-cair.mp4'])}
                durasiFootageDtk={asetTersedia.jejakFootage['kiriman-cair']?.durasi ?? 14.8}
                durasiSegmenDtk={Math.max(1, durasiDtk - tKiriman)}
                mulaiDariDetik={1.8}
                playbackRatePaksa={1.25}
                idPengganti="S12-C"
                judulPengganti="Konfirmasi & Dana Cair"
              />
            </Sequence>
          </BingkaiLaptop>

          {/* BingkaiHp kanan (petani: petani-ambil) */}
          <BingkaiHp
            tinggiLayar={tinggiHp}
            redup={!hpAktif}
            style={{ position: 'absolute', left: xHp, top: yHp }}
          >
            {frame < fPetani ? (
              <PutarFootage
                berkasFootage="petani-ambil.mp4"
                adaBerkas={Boolean(asetTersedia.berkasPublik['footage/petani-ambil.mp4'])}
                durasiFootageDtk={asetTersedia.jejakFootage['petani-ambil']?.durasi ?? 15.6}
                durasiSegmenDtk={0.5}
                mulaiDariDetik={4.8}
                playbackRatePaksa={0.05}
                idPengganti="S12-B"
                judulPengganti="Petani Mengambil Pesanan"
              />
            ) : (
              <Sequence from={fPetani} durationInFrames={Math.max(1, durationInFrames - fPetani)}>
                <PutarFootage
                  berkasFootage="petani-ambil.mp4"
                  adaBerkas={Boolean(asetTersedia.berkasPublik['footage/petani-ambil.mp4'])}
                  durasiFootageDtk={asetTersedia.jejakFootage['petani-ambil']?.durasi ?? 15.6}
                  durasiSegmenDtk={tKiriman - tPetani}
                  mulaiDariDetik={4.8}
                  playbackRatePaksa={1.4}
                  idPengganti="S12-B"
                  judulPengganti="Petani Mengambil Pesanan"
                />
              </Sequence>
            )}
          </BingkaiHp>
        </div>
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S15 PWA Tiga Babak

const AdeganPwaTigaBabak: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const dtk = frame / fps;

  const tBabakB = 9.6;
  const tBabakC = 14.0;
  const fBabakB = Math.round(tBabakB * fps);
  const fBabakC = Math.round(tBabakC * fps);

  const babakAktif = dtk < tBabakB ? 0 : dtk < tBabakC ? 1 : 2;

  const tinggiLayar = 845;
  const lebarLayar = Math.round(tinggiLayar * (9 / 19.5)); // 390
  const bezel = 14;
  const posX = 1120;
  const posY = 96;

  const kotakHpDiLayar: Kotak = useMemo(
    () => ({
      x: posX + bezel,
      y: posY + bezel,
      w: lebarLayar,
      h: tinggiLayar,
    }),
    [lebarLayar],
  );

  const jejakPengingat = asetTersedia.jejakFootage['pengingat'];

  const titikFokus = useMemo(() => {
    const semua: TitikFokus[] = [
      // Babak a: zoom in ke ikon Tani Muda (x 40-55%, y 39-47%), lalu pan ke menu pintasan (y 49-68%)
      {
        t: 1.0,
        selesai: 3.6,
        kotak: persenKeKotakLayar(kotakHpDiLayar, { x: 40, y: 39, w: 15, h: 8 }),
        skala: 1.9,
        label: 'Ikon layar utama',
      },
      {
        t: 4.3,
        selesai: 8.8,
        kotak: persenKeKotakLayar(kotakHpDiLayar, { x: 18, y: 49, w: 56, h: 19 }),
        skala: 1.85,
        label: 'Menu pintasan langsung',
      },
      // Babak b: pengaturan jam pengingat
      ...jejakKeTitikFokus(jejakPengingat, kotakHpDiLayar, {
        playbackRate: 1.4,
        mulaiDariDetikFootage: 6.4,
        offsetDetikAdegan: tBabakB,
        batasAkhirDetikAdegan: tBabakC,
        skalaMaks: 1.9,
      }),
      // Babak c: zoom 1.8 ke kartu notifikasi Tani Muda di dalam panel Android (top ~216..326 dari 845 = 25..39%)
      {
        t: tBabakC + 2.8,
        selesai: durationInFrames / fps - 0.3,
        kotak: persenKeKotakLayar(kotakHpDiLayar, { x: 4, y: 25, w: 92, h: 14 }),
        skala: 1.8,
        label: 'Notifikasi Tani Muda',
      },
    ];
    return semua;
  }, [durationInFrames, fps, jejakPengingat, kotakHpDiLayar]);

  const adaPintasan = Boolean(asetTersedia.berkasPublik['gambar/pintasan-pwa.png']);
  const poin = adegan.kontenKhusus?.poinPwa ?? [];
  const kotakSorotanNotif = persenKeKotakLayar(kotakHpDiLayar, { x: 3.6, y: 25.5, w: 92.8, h: 11.8 });

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <div
          style={{
            width: LEBAR_VIDEO,
            height: TINGGI_VIDEO,
            background: WARNA.latarTerang,
            fontFamily: HURUF_OUTFIT,
            position: 'relative',
          }}
        >
          {/* Tiga poin teks di kiri yang menyala sesuai babak */}
          <div
            style={{
              position: 'absolute',
              left: 86,
              top: 108,
              width: 820,
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <span
                style={{
                  padding: '6px 16px',
                  borderRadius: 9999,
                  background: WARNA.limau,
                  color: WARNA.hijauGelap,
                  fontWeight: 700,
                  fontSize: 18,
                }}
              >
                PWA · Web Push
              </span>
              <span style={{ fontSize: 28, fontWeight: 700, color: WARNA.teks }}>
                Pengalaman seperti aplikasi asli
              </span>
            </div>

            {poin.map((teks, idx) => {
              const menyala = idx === babakAktif;
              return (
                <div
                  key={teks}
                  style={{
                    borderRadius: 24,
                    padding: '24px 28px',
                    background: menyala ? WARNA.putih : 'rgba(255, 255, 255, 0.55)',
                    border: `2px solid ${menyala ? WARNA.limau : 'rgba(46, 53, 71, 0.1)'}`,
                    boxShadow: menyala ? '0 16px 36px rgba(134, 194, 50, 0.2)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    opacity: menyala ? 1 : 0.58,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: menyala ? WARNA.limau : 'rgba(107, 114, 128, 0.18)',
                      color: menyala ? WARNA.hijauGelap : WARNA.teksPendukung,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: menyala ? 700 : 500,
                      color: WARNA.teks,
                      lineHeight: 1.32,
                    }}
                  >
                    {teks}
                  </div>
                </div>
              );
            })}
          </div>

          {/* BingkaiHp kanan dengan tiga babak */}
          <BingkaiHp tinggiLayar={tinggiLayar} style={{ position: 'absolute', left: posX, top: posY }}>
            {/* Babak a: gambar/pintasan-pwa.png, dipotong ketat di y < 69.5% agar Uninstall & More features TIDAK PERNAH tampil */}
            <Sequence from={0} durationInFrames={fBabakB}>
              {adaPintasan ? (
                <div
                  style={{
                    width: lebarLayar,
                    height: tinggiLayar,
                    background: '#0C0F14',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: lebarLayar,
                      height: Math.round(tinggiLayar * 0.702),
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <Img
                      src={staticFile('gambar/pintasan-pwa.png')}
                      style={{
                        width: lebarLayar,
                        height: tinggiLayar,
                        objectFit: 'cover',
                        objectPosition: 'top center',
                        display: 'block',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 22,
                        background: 'linear-gradient(180deg, rgba(12,15,20,0) 0%, #0C0F14 100%)',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <KotakPengganti id="S15-A" judul="Pintasan PWA" gelap />
              )}
            </Sequence>

            {/* Babak b: footage pengingat */}
            <Sequence from={fBabakB} durationInFrames={Math.max(1, fBabakC - fBabakB)}>
              <PutarFootage
                berkasFootage="pengingat.mp4"
                adaBerkas={Boolean(asetTersedia.berkasPublik['footage/pengingat.mp4'])}
                durasiFootageDtk={jejakPengingat?.durasi ?? 31.9}
                durasiSegmenDtk={tBabakC - tBabakB}
                mulaiDariDetik={6.4}
                playbackRatePaksa={1.4}
                idPengganti="S15-B"
                judulPengganti="Pengingat Jam Sendiri"
              />
            </Sequence>

            {/* Babak c: Animasi notifikasi Android murni React */}
            <Sequence from={fBabakC} durationInFrames={Math.max(1, durationInFrames - fBabakC)}>
              <AnimasiNotifikasiPwa lebarLayar={lebarLayar} tinggiLayar={tinggiLayar} />
            </Sequence>
          </BingkaiHp>

          <Sorotan
            kotak={kotakSorotanNotif}
            label="Notifikasi Tugas Kebun"
            mulaiDetik={tBabakC + 2.75}
            selesaiDetik={tBabakC + 4.35}
          />
        </div>
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S17 Admin + BingkaiHp kecil masuk dari kanan

const AdeganAdminGanda: React.FC<{
  adegan: DefinisiAdegan;
  asetTersedia: PetaAsetTersedia;
}> = ({ adegan, asetTersedia }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const durasiDtk = durationInFrames / fps;

  const lebarLaptop = 1120;
  const tinggiBilah = 40;
  const bezelLaptop = 12;
  const tinggiLaptop = Math.round(lebarLaptop * (10 / 16)); // 700
  const xLaptop = 92;
  const yLaptop = 64;

  const tinggiHp = 715;
  const lebarHp = Math.round(tinggiHp * (9 / 19.5)); // 330
  const bezelHp = Math.max(8, Math.round(14 * (tinggiHp / 845)));
  const xHp = 1396;
  const yHp = 136;

  const tMasukHp = 4.8;
  const fMasukHp = Math.round(tMasukHp * fps);
  const pMasukHp =
    frame < fMasukHp
      ? 0
      : spring({
          frame: frame - fMasukHp,
          fps,
          config: { damping: 22, mass: 0.85 },
        });

  const kotakLaptop: Kotak = useMemo(
    () => ({
      x: xLaptop + bezelLaptop,
      y: yLaptop + bezelLaptop + tinggiBilah,
      w: lebarLaptop,
      h: tinggiLaptop,
    }),
    [tinggiLaptop],
  );
  const kotakHp: Kotak = useMemo(
    () => ({
      x: xHp + bezelHp,
      y: yHp + bezelHp,
      w: lebarHp,
      h: tinggiHp,
    }),
    [bezelHp, lebarHp],
  );

  const jejakAdmin = asetTersedia.jejakFootage['admin'];
  const jejakNonaktif = asetTersedia.jejakFootage['akun-nonaktif'];

  const titikFokus = useMemo(() => {
    const titikAdmin = jejakKeTitikFokus(jejakAdmin, kotakLaptop, {
      playbackRate: 1.2,
      skalaMaks: 1.55,
    }).filter((p) => p.t < 4.5 || p.t > 8.6);

    const bannerNonaktif: TitikFokus = {
      t: tMasukHp + 0.7,
      selesai: tMasukHp + 3.0,
      kotak: persenKeKotakLayar(kotakHp, { x: 4, y: 2, w: 92, h: 24 }),
      skala: 1.65,
      label: 'Banner alasan nonaktif',
    };

    return [...titikAdmin, bannerNonaktif].sort((a, b) => a.t - b.t);
  }, [jejakAdmin, kotakHp, kotakLaptop]);

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, position: 'relative', overflow: 'hidden' }}>
      <Kamera titikFokus={titikFokus}>
        <LatarTerangDekorasi kode={adegan.id} subjudul={adegan.judul} />

        <BingkaiLaptop
          lebarLayar={lebarLaptop}
          tinggiBilah={tinggiBilah}
          style={{ position: 'absolute', left: xLaptop, top: yLaptop }}
        >
          <PutarFootage
            berkasFootage="admin.mp4"
            adaBerkas={Boolean(asetTersedia.berkasPublik['footage/admin.mp4'])}
            durasiFootageDtk={jejakAdmin?.durasi ?? 16.8}
            durasiSegmenDtk={durasiDtk}
            playbackRatePaksa={1.2}
            idPengganti="S17-A"
            judulPengganti="Panel Admin"
          />
        </BingkaiLaptop>

        {/* BingkaiHp kecil masuk dari kanan berisi akun-nonaktif */}
        <div
          style={{
            position: 'absolute',
            left: xHp,
            top: yHp,
            transform: `translateX(${((1 - pMasukHp) * 580).toFixed(1)}px)`,
            opacity: pMasukHp,
            zIndex: 18,
          }}
        >
          <BingkaiHp tinggiLayar={tinggiHp}>
            <Sequence from={fMasukHp} durationInFrames={Math.max(1, durationInFrames - fMasukHp)}>
              <PutarFootage
                berkasFootage="akun-nonaktif.mp4"
                adaBerkas={Boolean(asetTersedia.berkasPublik['footage/akun-nonaktif.mp4'])}
                durasiFootageDtk={jejakNonaktif?.durasi ?? 7.7}
                durasiSegmenDtk={Math.max(1, durasiDtk - tMasukHp)}
                mulaiDariDetik={0.6}
                playbackRatePaksa={1.0}
                idPengganti="S17-B"
                judulPengganti="Banner Akun Nonaktif"
              />
            </Sequence>
          </BingkaiHp>
        </div>
      </Kamera>

      {adegan.keteranganBawah ? (
        <KeteranganBawah
          judul={adegan.keteranganBawah.judul}
          manfaat={adegan.keteranganBawah.manfaat}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- S18 Kisi Enam Kartu Teknologi

const AdeganTeknologi: React.FC<{ adegan: DefinisiAdegan }> = ({ adegan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const kartu = adegan.kontenKhusus?.kartuTeknologi ?? [];

  const munculKepala = spring({ frame, fps, config: { damping: 200, mass: 0.9 } });

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        background: WARNA.latarGelap,
        fontFamily: HURUF_OUTFIT,
        color: WARNA.putih,
        padding: '68px 104px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          marginBottom: 38,
          opacity: munculKepala,
          transform: `translateY(${((1 - munculKepala) * 14).toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 18px',
            borderRadius: 9999,
            background: 'rgba(134, 194, 50, 0.16)',
            border: `1.5px solid ${WARNA.limau}`,
            color: WARNA.limau,
            fontSize: 19,
            fontWeight: 700,
            marginBottom: 12,
          }}
        >
          Arsitektur &amp; Infrastruktur
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: '-0.02em' }}>
          Teknologi modern dengan keamanan berlapis
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 24,
        }}
      >
        {kartu.map((item, idx) => {
          const tundaFrame = 8 + idx * 8;
          const p =
            frame < tundaFrame
              ? 0
              : spring({
                  frame: frame - tundaFrame,
                  fps,
                  config: { damping: 18, mass: 0.85 },
                });
          return (
            <div
              key={item.judul}
              style={{
                background: WARNA.kartuGelap,
                borderRadius: 24,
                padding: '28px 28px',
                border: '1.5px solid rgba(134, 194, 50, 0.25)',
                boxShadow: '0 18px 40px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                opacity: p,
                transform: `translateY(${((1 - p) * 26).toFixed(2)}px)`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  background: 'rgba(134, 194, 50, 0.16)',
                  color: WARNA.limau,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IkonGaris nama={item.ikon} ukuran={28} />
              </div>
              <div style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.25 }}>{item.judul}</div>
              <div style={{ fontSize: 19, color: '#B4C0D0', lineHeight: 1.4 }}>{item.rincian}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- S19 Penutup

const AdeganPenutup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pLogo = spring({ frame, fps, config: { damping: 18, mass: 0.9 } });
  const pTagline = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 200, mass: 0.9 } });
  const pTautan = spring({ frame: Math.max(0, frame - 34), fps, config: { damping: 200, mass: 0.9 } });

  return (
    <div
      style={{
        width: LEBAR_VIDEO,
        height: TINGGI_VIDEO,
        background: `radial-gradient(circle at 50% 38%, #1E2C16 0%, ${WARNA.latarGelap} 74%)`,
        fontFamily: HURUF_OUTFIT,
        color: WARNA.putih,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          transform: `scale(${pLogo.toFixed(4)})`,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            width: 108,
            height: 108,
            borderRadius: 28,
            background: 'rgba(134, 194, 50, 0.14)',
            border: '2px solid rgba(134, 194, 50, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img src={staticFile('logo/logo-tanda.svg')} style={{ width: 76, height: 76 }} />
        </div>
        <div style={{ fontSize: 74, fontWeight: 700, letterSpacing: '-0.03em' }}>Tani Muda</div>
      </div>

      <div
        style={{
          fontSize: 42,
          fontWeight: 600,
          color: '#E7F3D4',
          marginBottom: 44,
          opacity: pTagline,
          transform: `translateY(${((1 - pTagline) * 14).toFixed(2)}px)`,
        }}
      >
        Bertani itu bisa untung, asal direncanakan.
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          opacity: pTautan,
          transform: `translateY(${((1 - pTautan) * 14).toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            padding: '14px 36px',
            borderRadius: 9999,
            background: WARNA.limau,
            color: WARNA.hijauGelap,
            fontSize: 30,
            fontWeight: 700,
            boxShadow: '0 14px 34px rgba(134, 194, 50, 0.3)',
          }}
        >
          www.tani-muda.my.id
        </div>

        <div
          style={{
            padding: '10px 28px',
            borderRadius: 9999,
            background: WARNA.kartuGelap,
            border: '1.5px solid rgba(255, 255, 255, 0.14)',
            color: '#DCE4EE',
            fontSize: 23,
            fontWeight: 500,
          }}
        >
          github.com/MuchhammadRevaldy/Tani-Muda
        </div>

        <div
          style={{
            marginTop: 10,
            fontSize: 26,
            fontWeight: 700,
            color: WARNA.limau,
            letterSpacing: '0.02em',
          }}
        >
          Tim: {NAMA_TIM}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- Latar Dekorasi Halus Adegan Perangkat

const LatarTerangDekorasi: React.FC<{ kode: string; subjudul: string }> = ({ kode, subjudul }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(circle at 72% 45%, #FFFFFF 0%, ${WARNA.latarTerang} 74%)`,
      fontFamily: HURUF_OUTFIT,
      pointerEvents: 'none',
    }}
  >
    {/* Lencana sudut kiri atas yang tidak bertabrakan dengan perangkat maupun keterangan bawah */}
    <div
      style={{
        position: 'absolute',
        left: 56,
        top: 52,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Img src={staticFile('logo/logo-tanda.svg')} style={{ width: 34, height: 34 }} />
      <span style={{ fontSize: 22, fontWeight: 700, color: WARNA.hijauGelap }}>Tani Muda</span>
      <span
        style={{
          padding: '4px 12px',
          borderRadius: 9999,
          background: 'rgba(134, 194, 50, 0.2)',
          color: WARNA.hijauGelap,
          fontSize: 15,
          fontWeight: 700,
        }}
      >
        {kode} · {subjudul}
      </span>
    </div>
  </div>
);

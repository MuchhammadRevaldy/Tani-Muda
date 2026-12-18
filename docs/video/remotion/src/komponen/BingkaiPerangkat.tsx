import React from 'react';
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { HURUF_OUTFIT, WARNA } from '../tema';
import { IkonGaris } from './IkonGaris';
import { KotakPengganti } from './Antarmuka';

export function hitungPlaybackRate(sisaFootageDtk: number, durasiTampilDtk: number): number {
  if (sisaFootageDtk <= durasiTampilDtk) return 1;
  return Math.min(1.4, Number((sisaFootageDtk / Math.max(0.5, durasiTampilDtk)).toFixed(3)));
}

export const PutarFootage: React.FC<{
  berkasFootage: string;
  adaBerkas: boolean;
  durasiFootageDtk: number;
  durasiSegmenDtk: number;
  mulaiDariDetik?: number;
  playbackRatePaksa?: number;
  idPengganti: string;
  judulPengganti: string;
}> = ({
  berkasFootage,
  adaBerkas,
  durasiFootageDtk,
  durasiSegmenDtk,
  mulaiDariDetik = 0,
  playbackRatePaksa,
  idPengganti,
  judulPengganti,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!adaBerkas) {
    return <KotakPengganti id={idPengganti} judul={judulPengganti} />;
  }

  const sisaDtk = Math.max(0.4, durasiFootageDtk - mulaiDariDetik);
  const rate = playbackRatePaksa ?? hitungPlaybackRate(sisaDtk, durasiSegmenDtk);
  const trimBefore = Math.max(0, Math.round(mulaiDariDetik * fps));
  const batasFrameLokal = Math.max(1, Math.floor(((sisaDtk - 0.1) / rate) * fps));
  const dibekukan = frame >= batasFrameLokal;

  return (
    <Freeze frame={batasFrameLokal - 1} active={dibekukan}>
      <OffthreadVideo
        src={staticFile(`footage/${berkasFootage}`)}
        muted
        trimBefore={trimBefore}
        playbackRate={rate}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </Freeze>
  );
};

/**
 * BingkaiHp: rasio layar 9:19.5, sudut luar 64px (diskalakan proporsional bila ukuran kecil),
 * bezel #0B0F14 14px, bayangan lembut.
 */
export const BingkaiHp: React.FC<{
  tinggiLayar?: number;
  redup?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ tinggiLayar = 845, redup = false, style, children }) => {
  const skalaUkuran = tinggiLayar / 845;
  const lebarLayar = Math.round(tinggiLayar * (9 / 19.5));
  const bezel = Math.max(8, Math.round(14 * skalaUkuran));
  const sudutLuar = Math.round(64 * skalaUkuran);
  const sudutDalam = Math.max(24, sudutLuar - bezel);

  return (
    <div
      style={{
        width: lebarLayar + bezel * 2,
        height: tinggiLayar + bezel * 2,
        padding: bezel,
        boxSizing: 'border-box',
        borderRadius: sudutLuar,
        background: WARNA.bezel,
        boxShadow: redup
          ? '0 16px 36px rgba(11, 15, 20, 0.2)'
          : '0 28px 64px rgba(11, 15, 20, 0.34), 0 0 0 1.5px rgba(255, 255, 255, 0.08)',
        position: 'relative',
        opacity: redup ? 0.42 : 1,
        filter: redup ? 'grayscale(0.25)' : 'none',
        transition: 'opacity 0.35s ease',
        ...style,
      }}
    >
      <div
        style={{
          width: lebarLayar,
          height: tinggiLayar,
          borderRadius: sudutDalam,
          overflow: 'hidden',
          position: 'relative',
          background: WARNA.latarTerang,
        }}
      >
        {children}
      </div>
      {/* Kapsul speaker tipis di bezel atas */}
      <div
        style={{
          position: 'absolute',
          top: Math.max(4, Math.round(bezel * 0.42)),
          left: '50%',
          transform: 'translateX(-50%)',
          width: Math.round(72 * skalaUkuran),
          height: Math.max(3, Math.round(4 * skalaUkuran)),
          borderRadius: 9999,
          background: 'rgba(255, 255, 255, 0.16)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

/**
 * BingkaiLaptop: layar 16:10 dengan bilah peramban sederhana bertuliskan "tani-muda.my.id".
 */
export const BingkaiLaptop: React.FC<{
  lebarLayar?: number;
  tinggiBilah?: number;
  redup?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ lebarLayar = 1216, tinggiBilah = 42, redup = false, style, children }) => {
  const tinggiKonten = Math.round(lebarLayar * (10 / 16));
  const bezel = 12;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: redup ? 0.42 : 1,
        filter: redup ? 'grayscale(0.25)' : 'none',
        ...style,
      }}
    >
      <div
        style={{
          width: lebarLayar + bezel * 2,
          height: tinggiKonten + tinggiBilah + bezel * 2,
          padding: bezel,
          boxSizing: 'border-box',
          borderRadius: '26px 26px 14px 14px',
          background: WARNA.bezel,
          boxShadow: redup
            ? '0 18px 36px rgba(11, 15, 20, 0.2)'
            : '0 30px 70px rgba(11, 15, 20, 0.34), 0 0 0 1.5px rgba(255,255,255,0.08)',
        }}
      >
        {/* Bilah peramban sederhana */}
        <div
          style={{
            width: lebarLayar,
            height: tinggiBilah,
            background: '#18202C',
            borderRadius: '16px 16px 0 0',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            boxSizing: 'border-box',
            gap: 14,
            fontFamily: HURUF_OUTFIT,
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#475569' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#475569' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#475569' }} />
          </div>
          <div
            style={{
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 20px',
              borderRadius: 9999,
              background: '#0F151E',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#DCE4EE',
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            <IkonGaris nama="kunci" ukuran={13} warna={WARNA.limau} />
            <span>tani-muda.my.id</span>
          </div>
          <div style={{ width: 44 }} />
        </div>

        {/* Area layar 16:10 */}
        <div
          style={{
            width: lebarLayar,
            height: tinggiKonten,
            borderRadius: '0 0 12px 12px',
            overflow: 'hidden',
            position: 'relative',
            background: WARNA.latarTerang,
          }}
        >
          {children}
        </div>
      </div>

      {/* Alas bawah laptop */}
      <div
        style={{
          width: Math.round((lebarLayar + bezel * 2) * 1.07),
          height: 14,
          borderRadius: '2px 2px 14px 14px',
          background: 'linear-gradient(180deg, #273142 0%, #131923 100%)',
          boxShadow: '0 14px 28px rgba(11, 15, 20, 0.28)',
        }}
      />
    </div>
  );
};

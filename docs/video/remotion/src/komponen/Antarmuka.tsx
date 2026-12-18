import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HURUF_OUTFIT, Kotak, WARNA } from '../tema';

export const KotakPengganti: React.FC<{
  id: string;
  judul: string;
  lebar?: number | string;
  tinggi?: number | string;
  gelap?: boolean;
}> = ({ id, judul, lebar = '100%', tinggi = '100%', gelap = false }) => (
  <div
    style={{
      width: lebar,
      height: tinggi,
      borderRadius: 24,
      border: `2.5px dashed ${WARNA.limau}`,
      background: gelap ? WARNA.kartuGelap : WARNA.latarTerang,
      color: gelap ? WARNA.putih : WARNA.teks,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      padding: 24,
      boxSizing: 'border-box',
      fontFamily: HURUF_OUTFIT,
      textAlign: 'center',
    }}
  >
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
      {id}
    </span>
    <span style={{ fontSize: 22, fontWeight: 600 }}>{judul}</span>
  </div>
);

export const KeteranganBawah: React.FC<{
  judul: string;
  manfaat: string;
  lebarMaks?: number;
}> = ({ judul, manfaat, lebarMaks = 780 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const masukJudul = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 200, mass: 0.8 },
  });
  const masukManfaat = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 200, mass: 0.8 },
  });
  const keluar = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        bottom: 28,
        maxWidth: lebarMaks,
        zIndex: 50,
        pointerEvents: 'none',
        fontFamily: HURUF_OUTFIT,
        opacity: keluar,
      }}
    >
      <div
        style={{
          background: 'rgba(17, 23, 32, 0.9)',
          backdropFilter: 'blur(14px)',
          border: '1.5px solid rgba(134, 194, 50, 0.48)',
          borderRadius: 24,
          padding: '15px 24px',
          boxShadow: '0 16px 38px rgba(11, 15, 20, 0.36)',
          transform: `translateY(${((1 - masukJudul) * 16).toFixed(2)}px)`,
          opacity: masukJudul,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <span
            style={{
              width: 10,
              height: 28,
              borderRadius: 9999,
              background: WARNA.limau,
              flexShrink: 0,
            }}
          />
          <div
            style={{
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.15,
              color: WARNA.putih,
              letterSpacing: '-0.02em',
            }}
          >
            {judul}
          </div>
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 400,
            lineHeight: 1.32,
            color: '#E5ECD8',
            paddingLeft: 22,
            opacity: masukManfaat,
            transform: `translateY(${((1 - masukManfaat) * 12).toFixed(2)}px)`,
          }}
        >
          {manfaat}
        </div>
      </div>
    </div>
  );
};

export const Sorotan: React.FC<{
  kotak: Kotak;
  label?: string;
  mulaiDetik?: number;
  selesaiDetik?: number;
}> = ({ kotak, label, mulaiDetik = 0, selesaiDetik }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dtk = frame / fps;

  if (dtk < mulaiDetik) return null;
  if (selesaiDetik !== undefined && dtk > selesaiDetik) return null;

  const masuk = spring({
    frame: Math.max(0, frame - Math.round(mulaiDetik * fps)),
    fps,
    config: { damping: 18, mass: 0.7 },
  });
  const denyut = 1 + 0.05 * Math.sin((frame / fps) * Math.PI * 3.2);

  return (
    <div
      style={{
        position: 'absolute',
        left: kotak.x - 8,
        top: kotak.y - 8,
        width: kotak.w + 16,
        height: kotak.h + 16,
        borderRadius: 20,
        border: `3.5px solid ${WARNA.limau}`,
        boxShadow: `0 0 0 6px rgba(134, 194, 50, 0.24), 0 8px 24px rgba(31, 42, 18, 0.22)`,
        transform: `scale(${(masuk * denyut).toFixed(3)})`,
        opacity: masuk,
        pointerEvents: 'none',
        zIndex: 30,
        fontFamily: HURUF_OUTFIT,
      }}
    >
      {label ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -38,
            padding: '5px 14px',
            borderRadius: 9999,
            background: WARNA.limau,
            color: WARNA.hijauGelap,
            fontSize: 16,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

export const Langkah: React.FC<{
  daftar: string[];
  indeksAktif: number;
  gelap?: boolean;
}> = ({ daftar, indeksAktif, gelap = false }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        flexWrap: 'nowrap',
        fontFamily: HURUF_OUTFIT,
      }}
    >
      {daftar.map((teks, i) => {
        const aktif = i === indeksAktif;
        const lewat = i < indeksAktif;
        return (
          <React.Fragment key={teks}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 18px',
                borderRadius: 9999,
                background: aktif
                  ? WARNA.limau
                  : lewat
                    ? 'rgba(134, 194, 50, 0.2)'
                    : gelap
                      ? WARNA.kartuGelap
                      : WARNA.putih,
                color: aktif
                  ? WARNA.hijauGelap
                  : gelap
                    ? WARNA.putih
                    : WARNA.teks,
                border: `1.5px solid ${aktif || lewat ? WARNA.limau : 'rgba(107, 114, 128, 0.28)'}`,
                boxShadow: aktif ? '0 8px 22px rgba(134, 194, 50, 0.35)' : 'none',
                fontWeight: aktif ? 700 : 500,
                fontSize: 18,
                transition: 'all 0.2s ease',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: aktif ? WARNA.hijauGelap : lewat ? WARNA.limau : 'rgba(107,114,128,0.2)',
                  color: aktif ? WARNA.limau : lewat ? WARNA.hijauGelap : WARNA.teksPendukung,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span style={{ whiteSpace: 'nowrap' }}>{teks}</span>
            </div>
            {i < daftar.length - 1 ? (
              <div
                style={{
                  width: 22,
                  height: 2.5,
                  borderRadius: 2,
                  background: lewat ? WARNA.limau : 'rgba(107, 114, 128, 0.3)',
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

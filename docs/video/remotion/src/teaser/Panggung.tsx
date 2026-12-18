// Disesuaikan dari video/src/v2/Panggung.tsx (JudulKata, kataJudul) dan video/src/v2/Subtitel.tsx
// (teaser Oktober): waktu kata diambil dari src/data/kata-suara.json, latar diganti "latar tenang".
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { frameKata, frasaAdegan } from '../data/kata';
import { HURUF_OUTFIT } from '../tema';
import { IkonTani, type NamaIkonTani } from './IkonTani';

export const TENANG = {
  krem: '#F4F7EF',
  bukit: '#E3EDD3',
  gelap: '#111720',
  bukitGelap: '#1A2230',
  teks: '#2E3547',
  teksGelap: '#F4F7EF',
  limauTua: '#4E7A12',
  oranye: '#F27F3D',
  pendukung: '#5A6273',
  pendukungGelap: '#B8C4D4',
};

const klem = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Latar tenang: krem polos (atau gelap), satu garis bukit landai sangat pucat di 18% bawah,
 * tekstur bintik 3%, dan paling banyak dua ikon kecil melayang pelan.
 */
export const LatarTenang: React.FC<{ gelap?: boolean; ikon?: NamaIkonTani[] }> = ({ gelap = false, ikon = [] }) => {
  const frame = useCurrentFrame();
  const dasar = gelap ? TENANG.gelap : TENANG.krem;
  const bukit = gelap ? TENANG.bukitGelap : TENANG.bukit;
  const posisi = [
    { x: 1640, y: 170 },
    { x: 250, y: 760 },
  ];
  return (
    <AbsoluteFill style={{ background: dasar }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="bintik-tenang" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="5" r="1.6" fill={gelap ? '#FFFFFF' : '#2E3547'} />
            <circle cx="15" cy="16" r="1.2" fill={gelap ? '#FFFFFF' : '#2E3547'} />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#bintik-tenang)" opacity={0.03} />
        <path d="M0 905 C 380 860, 760 890, 1080 872 S 1660 846, 1920 884 L1920 1080 L0 1080 Z" fill={bukit} />
      </svg>
      {ikon.slice(0, 2).map((n, i) => {
        const y = Math.sin((frame + i * 70) / 70) * 10;
        const x = Math.cos((frame + i * 50) / 95) * 6;
        return (
          <div key={n} style={{ position: 'absolute', left: posisi[i].x + x, top: posisi[i].y + y, opacity: 0.5 }}>
            <IkonTani nama={n} ukuran={72} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Masuk dengan pegas (skala 0.6 → 1, naik 30px), lalu mengayun sangat pelan; memudar di akhir adegan. */
export const Muncul: React.FC<{
  frame: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
  ayun?: boolean;
}> = ({ frame: f0, style, children, ayun = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = frame < f0 ? 0 : spring({ frame: frame - f0, fps, config: { damping: 14, mass: 0.7 } });
  const keluar = interpolate(frame, [durationInFrames - 12, durationInFrames - 2], [1, 0], klem);
  const goyang = ayun ? Math.sin((frame - f0) / 38) * 3 * Math.min(1, p) : 0;
  return (
    <div
      style={{
        ...style,
        opacity: Math.min(1, p * 1.4) * keluar,
        transform: `${style?.transform ?? ''} translateY(${((1 - p) * 30 + goyang).toFixed(1)}px) scale(${(0.6 + 0.4 * p).toFixed(3)})`,
      }}
    >
      {children}
    </div>
  );
};

export interface KataJudul {
  teks: string;
  frame: number;
  sorot?: boolean;
}

/**
 * Kata judul dari narasi: tiap kata muncul saat diucapkan. Kata yang tidak ditemukan di narasi
 * muncul 5 frame setelah kata sebelumnya.
 */
export function kataJudul(adegan: string, frasa: string, sorot: string[] = [], mulaiCadangan = 10): KataJudul[] {
  let akhir = mulaiCadangan - 5;
  return frasa.split(' ').map((t) => {
    const bersih = t.replace(/[.,]/g, '');
    const f = frameKata(adegan, bersih, 1, -1);
    akhir = f > 0 && f >= akhir ? f : akhir + 5;
    return { teks: t, frame: akhir, sorot: sorot.includes(bersih) };
  });
}

export const JudulKata: React.FC<{
  kata: KataJudul[];
  ukuran?: number;
  warna?: string;
  rata?: 'left' | 'center';
  lebarMaks?: number;
}> = ({ kata, ukuran = 72, warna = TENANG.teks, rata = 'left', lebarMaks }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontFamily: HURUF_OUTFIT,
        fontSize: ukuran,
        fontWeight: 800,
        lineHeight: 1.08,
        letterSpacing: -1,
        color: warna,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: rata === 'center' ? 'center' : 'flex-start',
        columnGap: ukuran * 0.26,
        maxWidth: lebarMaks,
      }}
    >
      {kata.map((k, i) => {
        const p = frame < k.frame ? 0 : spring({ frame: frame - k.frame, fps, config: { damping: 13, mass: 0.6 } });
        return (
          <span
            key={`${k.teks}-${i}`}
            style={{
              display: 'inline-block',
              color: k.sorot ? TENANG.oranye : undefined,
              opacity: Math.min(1, p * 1.4),
              transform: `translateY(${((1 - p) * 28).toFixed(1)}px) rotate(${((1 - p) * -4).toFixed(2)}deg)`,
            }}
          >
            {k.teks}
          </span>
        );
      })}
    </div>
  );
};

/** Subtitel narasi tanpa kotak, 34px, maksimal 2 baris, berganti per frasa, di tengah bawah. */
export const SubtitelNarasi: React.FC<{ adegan: string; gelap?: boolean; bawah?: number }> = ({ adegan, gelap = false, bawah = 56 }) => {
  const frame = useCurrentFrame();
  const frasa = frasaAdegan(adegan);
  const aktif = frasa.find((f, i) => frame >= f.mulaiFrame - 2 && frame < (frasa[i + 1]?.mulaiFrame ?? f.selesaiFrame + 30));
  if (!aktif) return null;
  const masuk = interpolate(frame, [aktif.mulaiFrame - 2, aktif.mulaiFrame + 6], [0, 1], klem);
  return (
    <div
      style={{
        position: 'absolute',
        left: 260,
        right: 260,
        bottom: bawah,
        textAlign: 'center',
        fontFamily: HURUF_OUTFIT,
        fontSize: 34,
        fontWeight: 600,
        lineHeight: 1.3,
        color: gelap ? TENANG.teksGelap : TENANG.teks,
        textShadow: gelap ? '0 2px 14px rgba(0,0,0,0.5)' : '0 1px 0 rgba(255,255,255,0.8)',
        opacity: masuk,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}
    >
      {aktif.teks}
    </div>
  );
};

/** Label kecil di bawah ilustrasi (2–3 kata, 28px, 600). */
export const LabelIlustrasi: React.FC<{ teks: string; gelap?: boolean; ukuran?: number }> = ({ teks, gelap = false, ukuran = 28 }) => (
  <div
    style={{
      fontFamily: HURUF_OUTFIT,
      fontSize: ukuran,
      fontWeight: 600,
      color: gelap ? TENANG.teksGelap : TENANG.teks,
      textAlign: 'center',
      marginTop: 10,
      whiteSpace: 'nowrap',
    }}
  >
    {teks}
  </div>
);

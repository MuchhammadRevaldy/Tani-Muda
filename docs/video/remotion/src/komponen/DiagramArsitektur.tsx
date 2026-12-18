import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HURUF_OUTFIT, LEBAR_VIDEO, TINGGI_VIDEO } from '../tema';

/**
 * S18: diagram arsitektur bergambar yang tersusun mengikuti narasi. Waktu tiap komponen
 * diperkirakan dari posisi kata di naskah S18 (belum memakai transkrip per kata).
 */

const LIMAU = '#86C232';
const LIMAU_TUA = '#4E7A12';
const HIJAU_GELAP = '#1F2A12';
const ORANYE = '#F27F3D';
const TEKS = '#2E3547';
const KREM = '#F4F7EF';
const BUKIT = '#E3EDD3';

// Detik kata kunci diucapkan di S18.mp3 (perkiraan rata per kata).
const T = {
  react: 1.6,
  laravel: 2.5,
  serviceWorker: 3.4,
  vercel: 5.7,
  serverPribadi: 6.6,
  keamanan: 7.9,
};

const usePegas = (detik: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(detik * fps);
  return frame < f0 ? 0 : spring({ frame: frame - f0, fps, config: { damping: 16, mass: 0.7 } });
};

const useGaris = (detik: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(detik * fps);
  return interpolate(frame, [f0, f0 + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

const Muncul: React.FC<{ p: number; x: number; y: number; children: React.ReactNode }> = ({ p, x, y, children }) => (
  <g
    transform={`translate(${x} ${y + (1 - p) * 30}) scale(${0.6 + 0.4 * p})`}
    opacity={Math.min(1, p * 1.3)}
  >
    {children}
  </g>
);

const Label: React.FC<{ x: number; y: number; teks: string; kecil?: string }> = ({ x, y, teks, kecil }) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fontSize={32} fontWeight={700} fill={TEKS}>
      {teks}
    </text>
    {kecil ? (
      <text x={x} y={y + 34} textAnchor="middle" fontSize={24} fontWeight={600} fill={LIMAU_TUA}>
        {kecil}
      </text>
    ) : null}
  </g>
);

export const DiagramArsitektur: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const pPerangkat = usePegas(T.react);
  const pServer = usePegas(T.laravel);
  const pLonceng = usePegas(T.serviceWorker);
  const pAwan = usePegas(T.vercel);
  const gPerangkatAwan = useGaris(T.vercel + 0.2);
  const gTerowongan = useGaris(T.serverPribadi);
  const pPerisai = usePegas(T.keamanan);
  const keluar = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ayun = Math.sin((frame / fps) * 1.4) * 3;

  const judul = ['Teknologi', 'modern,', 'keamanan', 'berlapis'];

  // Titik sambung (koordinat SVG 1920x1080).
  const perangkat = { x: 430, y: 610 };
  const awan = { x: 960, y: 360 };
  const server = { x: 1490, y: 610 };

  const panjangA = 620;
  const panjangB = 620;

  return (
    <div style={{ width: LEBAR_VIDEO, height: TINGGI_VIDEO, background: KREM, fontFamily: HURUF_OUTFIT, position: 'relative', overflow: 'hidden', opacity: keluar }}>
      <svg width={LEBAR_VIDEO} height={TINGGI_VIDEO} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <path d="M0 930 C 420 870, 760 905, 1080 880 S 1660 850, 1920 900 L1920 1080 L0 1080 Z" fill={BUKIT} />
      </svg>

      <div style={{ position: 'absolute', left: 104, top: 72 }}>
        <div style={{ fontSize: 24, fontWeight: 600, color: LIMAU_TUA, fontVariantNumeric: 'tabular-nums' }}>14 · Teknologi</div>
        <div style={{ display: 'flex', gap: 18, fontSize: 64, fontWeight: 800, color: TEKS, letterSpacing: -1, marginTop: 8 }}>
          {judul.map((k, i) => {
            const p = spring({ frame: Math.max(0, frame - 6 - i * 5), fps, config: { damping: 14, mass: 0.6 } });
            return (
              <span key={k} style={{ display: 'inline-block', color: k === 'berlapis' ? ORANYE : undefined, opacity: Math.min(1, p * 1.4), transform: `translateY(${((1 - p) * 26).toFixed(1)}px)` }}>
                {k}
              </span>
            );
          })}
        </div>
      </div>

      <svg width={LEBAR_VIDEO} height={TINGGI_VIDEO} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }} fontFamily={HURUF_OUTFIT}>
        {/* Garis data: perangkat -> awan (Vercel) */}
        <path
          d={`M${perangkat.x + 120} ${perangkat.y - 90} Q ${perangkat.x + 200} ${awan.y} ${awan.x - 150} ${awan.y + 10}`}
          stroke={LIMAU}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={panjangA}
          strokeDashoffset={panjangA * (1 - gPerangkatAwan)}
        />
        {/* Terowongan: awan -> server pribadi */}
        <path
          d={`M${awan.x + 150} ${awan.y + 10} Q ${server.x - 200} ${awan.y} ${server.x - 110} ${server.y - 90}`}
          stroke={HIJAU_GELAP}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${panjangB}`}
          strokeDashoffset={panjangB * (1 - gTerowongan)}
        />
        <g opacity={gTerowongan}>
          <rect x={1170} y={372} width={270} height={48} rx={24} fill="#FFFFFF" stroke={HIJAU_GELAP} strokeWidth={2} />
          <text x={1305} y={404} textAnchor="middle" fontSize={24} fontWeight={700} fill={HIJAU_GELAP}>
            Cloudflare Tunnel
          </text>
        </g>

        {/* Perangkat: laptop + HP (React) */}
        <Muncul p={pPerangkat} x={perangkat.x} y={perangkat.y + ayun}>
          <ellipse cx={0} cy={150} rx={240} ry={18} fill="rgba(31,42,18,0.10)" />
          <rect x={-230} y={-120} width={340} height={220} rx={18} fill={HIJAU_GELAP} />
          <rect x={-216} y={-106} width={312} height={192} rx={10} fill="#FFFFFF" />
          <rect x={-196} y={-86} width={150} height={20} rx={10} fill={LIMAU} />
          <rect x={-196} y={-52} width={260} height={14} rx={7} fill={BUKIT} />
          <rect x={-196} y={-28} width={220} height={14} rx={7} fill={BUKIT} />
          <rect x={-196} y={0} width={120} height={60} rx={10} fill="#EAF3DD" />
          <path d="M-260 100 H140 L120 128 H-240 Z" fill="#3A4630" />
          <rect x={120} y={-60} width={120} height={220} rx={20} fill={HIJAU_GELAP} />
          <rect x={130} y={-48} width={100} height={196} rx={12} fill="#FFFFFF" />
          <rect x={142} y={-34} width={60} height={14} rx={7} fill={LIMAU} />
          <rect x={142} y={-10} width={76} height={50} rx={8} fill="#EAF3DD" />
          <rect x={142} y={50} width={76} height={10} rx={5} fill={BUKIT} />
          <rect x={142} y={68} width={56} height={10} rx={5} fill={BUKIT} />
          {/* Lonceng web push di HP */}
          <g transform={`translate(232 -62) scale(${pLonceng})`} opacity={pLonceng}>
            <circle r={34} fill={ORANYE} />
            <path d="M-13 9 V-3 a13 13 0 0 1 26 0 V9 l5 5 H-18 Z" fill="#FFFFFF" />
            <circle cy={19} r={5} fill="#FFFFFF" />
          </g>
        </Muncul>
        <g opacity={pPerangkat}>
          <Label x={perangkat.x} y={perangkat.y + 210} teks="React + Vite + Tailwind" kecil={pLonceng > 0.5 ? 'Service worker · web push' : undefined} />
        </g>

        {/* Awan Vercel */}
        <Muncul p={pAwan} x={awan.x} y={awan.y + ayun * 0.6}>
          <path
            d="M-130 50 a60 60 0 0 1 10 -118 a80 80 0 0 1 150 -20 a64 64 0 0 1 100 70 a50 50 0 0 1 -10 68 Z"
            fill="#FFFFFF"
            stroke={LIMAU}
            strokeWidth={6}
          />
          <path d="M-24 22 L0 -20 L24 22 Z" fill={HIJAU_GELAP} />
        </Muncul>
        <g opacity={pAwan}>
          <Label x={awan.x} y={awan.y + 110} teks="Vercel" kecil="Frontend global" />
        </g>

        {/* Server pribadi (Laravel) */}
        <Muncul p={pServer} x={server.x} y={server.y + ayun}>
          <ellipse cx={0} cy={150} rx={170} ry={18} fill="rgba(31,42,18,0.10)" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${-110 + i * 84})`}>
              <rect x={-120} y={0} width={240} height={72} rx={14} fill={HIJAU_GELAP} />
              <circle cx={-86} cy={36} r={9} fill={i === 1 ? ORANYE : LIMAU} />
              <rect x={-60} y={28} width={120} height={14} rx={7} fill="#3A4630" />
              <rect x={74} y={24} width={24} height={24} rx={6} fill="#3A4630" />
            </g>
          ))}
        </Muncul>
        <g opacity={pServer}>
          <Label x={server.x} y={server.y + 210} teks="Laravel 13 + MariaDB" kecil="Server pribadi" />
        </g>

        {/* Perisai keamanan berlapis menaungi jalur data */}
        <Muncul p={pPerisai} x={960} y={668}>
          <path d="M0 -120 L110 -78 V10 C110 80 60 122 0 146 C-60 122 -110 80 -110 10 V-78 Z" fill={LIMAU} />
          <path d="M0 -92 L84 -60 V10 C84 64 46 98 0 116 C-46 98 -84 64 -84 10 V-60 Z" fill="#FFFFFF" opacity={0.9} />
          <path d="M-36 8 L-8 36 L44 -22" stroke={LIMAU_TUA} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Muncul>
        <g opacity={pPerisai}>
          <Label x={960} y={862} teks="Keamanan berlapis" kecil="OTP email · batas percobaan · dana ditahan" />
        </g>
      </svg>
    </div>
  );
};

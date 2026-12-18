import React from 'react';

/**
 * Ilustrasi tambahan video demo, gaya sama dengan ilustrasi teaser (Benda, Benda2, Benda3):
 * SVG datar, sudut membulat, bayangan bawah lembut. Semua memakai kotak 200×200 dan prop `ukuran`.
 */

const LIMAU = '#86C232';
const LIMAU_TEKAN = '#76B52A';
const HIJAU = '#1F2A12';
const DAUN = '#3D6B0E';
const ORANYE = '#F27F3D';
const TANAH = '#8A5A3B';
const KREM = '#FBF8F1';
const PUTIH = '#FFFFFF';
const ABU = '#D7DCE4';
const TEKS = '#2E3547';
const AIR = '#5BB8E8';
const EMAS = '#F5A524';

const Kotak: React.FC<{ ukuran: number; children: React.ReactNode }> = ({ ukuran, children }) => (
  <svg viewBox="0 0 200 200" width={ukuran} height={ukuran} style={{ overflow: 'visible' }}>
    <ellipse cx="100" cy="190" rx="70" ry="9" fill="rgba(46,53,71,0.14)" />
    {children}
  </svg>
);

const Tanya: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r="26" fill={ORANYE} />
    <path d="M-8 -6 C-8 -16 8 -16 8 -6 C8 2 0 2 0 10" stroke={PUTIH} strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cy="18" r="3.5" fill={PUTIH} />
  </g>
);

const Coret: React.FC = () => <path d="M30 170 L170 30" stroke={ORANYE} strokeWidth="12" strokeLinecap="round" opacity="0.9" />;

export const BukuTanya: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="40" y="40" width="110" height="140" rx="12" fill={DAUN} />
    <rect x="50" y="40" width="100" height="130" rx="10" fill={LIMAU} />
    <rect x="68" y="70" width="64" height="10" rx="5" fill={PUTIH} opacity="0.7" />
    <rect x="68" y="90" width="44" height="10" rx="5" fill={PUTIH} opacity="0.7" />
    <Tanya x={150} y={50} />
  </Kotak>
);

export const KalkulatorTanya: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="50" y="30" width="100" height="150" rx="14" fill={DAUN} />
    <rect x="62" y="44" width="76" height="32" rx="6" fill="#EEF8DF" />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={64 + (i % 3) * 26} y={88 + Math.floor(i / 3) * 28} width="20" height="20" rx="5" fill={i === 8 ? ORANYE : LIMAU} />
    ))}
    <Tanya x={150} y={38} />
  </Kotak>
);

export const Kalender: React.FC<{ ukuran?: number; lepas?: number; tanda?: boolean }> = ({ ukuran = 160, lepas = 0, tanda = true }) => (
  <Kotak ukuran={ukuran}>
    <rect x="30" y="40" width="140" height="140" rx="16" fill={PUTIH} stroke={ABU} strokeWidth="4" />
    <rect x="30" y="40" width="140" height="36" rx="16" fill={LIMAU} />
    <rect x="30" y="60" width="140" height="16" fill={LIMAU} />
    <rect x="58" y="28" width="10" height="28" rx="5" fill={DAUN} />
    <rect x="132" y="28" width="10" height="28" rx="5" fill={DAUN} />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={48 + (i % 3) * 38} y={90 + Math.floor(i / 3) * 28} width="26" height="18" rx="5" fill={tanda && i === 4 ? ORANYE : '#EEF1E8'} />
    ))}
    {lepas > 0 ? (
      <g transform={`translate(${120 + lepas * 30} ${110 + lepas * 40}) rotate(${18 + lepas * 22})`} opacity={1 - lepas * 0.3}>
        <rect x="-32" y="-26" width="64" height="52" rx="8" fill={KREM} stroke={ABU} strokeWidth="3" />
        <rect x="-20" y="-10" width="40" height="7" rx="3" fill={ABU} />
        <rect x="-20" y="4" width="28" height="7" rx="3" fill={ABU} />
      </g>
    ) : null}
  </Kotak>
);

/** Timbangan; `miring` -1..1 (0 = seimbang). */
export const Timbangan: React.FC<{ ukuran?: number; miring?: number }> = ({ ukuran = 160, miring = 0 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="94" y="60" width="12" height="118" rx="6" fill={TANAH} />
    <rect x="62" y="172" width="76" height="12" rx="6" fill={TANAH} />
    <g transform={`rotate(${miring * 14} 100 62)`}>
      <rect x="28" y="56" width="144" height="12" rx="6" fill={DAUN} />
      <path d="M40 66 L22 116 L74 116 L56 66" stroke={DAUN} strokeWidth="4" fill="none" />
      <path d="M160 66 L142 116 L194 116 L176 66" stroke={DAUN} strokeWidth="4" fill="none" transform="translate(-16 0)" />
      <path d="M18 116 Q48 140 78 116 Z" fill={LIMAU} />
      <path d="M122 116 Q152 140 182 116 Z" fill={EMAS} />
    </g>
    <circle cx="100" cy="60" r="10" fill={ORANYE} />
  </Kotak>
);

export const KertasHitung: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M44 24 L136 24 L160 48 L160 180 L44 180 Z" fill={KREM} stroke={ABU} strokeWidth="4" strokeLinejoin="round" />
    <path d="M136 24 L136 48 L160 48" fill="#EDE6D6" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x="60" y={64 + i * 28} width="52" height="9" rx="4" fill={ABU} />
        <rect x="120" y={64 + i * 28} width="24" height="9" rx="4" fill={LIMAU} />
      </g>
    ))}
    <rect x="60" y="150" width="84" height="4" rx="2" fill={TEKS} />
    <rect x="104" y="160" width="40" height="11" rx="5" fill={ORANYE} />
  </Kotak>
);

export const KartuIdentitas: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="22" y="54" width="156" height="110" rx="16" fill={PUTIH} stroke={ABU} strokeWidth="4" />
    <rect x="22" y="54" width="156" height="26" rx="16" fill={LIMAU} />
    <rect x="22" y="70" width="156" height="10" fill={LIMAU} />
    <circle cx="62" cy="116" r="20" fill="#EEF8DF" />
    <circle cx="62" cy="110" r="9" fill={DAUN} />
    <path d="M46 132 C50 120 74 120 78 132 Z" fill={DAUN} />
    <rect x="94" y="100" width="66" height="10" rx="5" fill={TEKS} />
    <rect x="94" y="120" width="48" height="9" rx="4" fill={ABU} />
    <rect x="94" y="138" width="56" height="9" rx="4" fill={ABU} />
  </Kotak>
);

export const AmplopKode: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="22" y="60" width="156" height="110" rx="14" fill={PUTIH} stroke={ABU} strokeWidth="4" />
    <path d="M26 66 L100 124 L174 66" stroke={ABU} strokeWidth="5" fill="none" strokeLinejoin="round" />
    <rect x="58" y="22" width="84" height="44" rx="12" fill={LIMAU} />
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={74 + i * 17} cy="44" r="5.5" fill={PUTIH} />
    ))}
  </Kotak>
);

/** Jam pasir; `t` 0..1 pasir turun. */
export const JamPasir: React.FC<{ ukuran?: number; t?: number }> = ({ ukuran = 160, t = 0.5 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="52" y="24" width="96" height="14" rx="7" fill={TANAH} />
    <rect x="52" y="166" width="96" height="14" rx="7" fill={TANAH} />
    <path d="M62 38 L138 38 C138 70 108 88 100 100 C108 112 138 130 138 166 L62 166 C62 130 92 112 100 100 C92 88 62 70 62 38 Z" fill="#EAF4F8" stroke={ABU} strokeWidth="4" />
    <path d={`M${70 + t * 22} ${46 + t * 40} L${130 - t * 22} ${46 + t * 40} L100 96 Z`} fill={EMAS} />
    <path d={`M74 160 L126 160 L${100 + 26 * (1 - t)} ${160 - 36 * t} L${100 - 26 * (1 - t)} ${160 - 36 * t} Z`} fill={EMAS} />
  </Kotak>
);

export const BungkusBenih: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M48 30 L152 30 L146 180 L54 180 Z" fill={LIMAU} />
    <path d="M48 30 L152 30 L150 52 L50 52 Z" fill={DAUN} />
    <circle cx="100" cy="112" r="34" fill={KREM} />
    <path d="M100 132 L100 104" stroke={DAUN} strokeWidth="6" strokeLinecap="round" />
    <path d="M100 112 C86 112 80 100 82 90 C94 90 100 100 100 112 Z" fill={LIMAU_TEKAN} />
    <path d="M100 106 C114 106 120 94 118 84 C106 84 100 94 100 106 Z" fill={LIMAU} />
    <rect x="70" y="156" width="60" height="9" rx="4" fill={PUTIH} opacity="0.8" />
  </Kotak>
);

export const KarungPupuk: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M50 44 C50 30 150 30 150 44 L160 168 C160 182 40 182 40 168 Z" fill="#E9DCC4" />
    <path d="M58 40 C80 50 120 50 142 40" stroke="#CDB894" strokeWidth="5" fill="none" />
    <rect x="66" y="88" width="68" height="52" rx="10" fill={LIMAU} />
    <path d="M86 124 C86 104 100 96 114 98 C114 116 102 124 86 124 Z" fill={PUTIH} />
  </Kotak>
);

export const AwanHujan: React.FC<{ ukuran?: number; frame?: number }> = ({ ukuran = 160, frame = 0 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M50 110 C26 110 22 78 46 72 C46 44 84 36 98 58 C112 34 156 42 152 76 C176 80 174 110 150 110 Z" fill="#B9C6CF" />
    {[0, 1, 2, 3].map((i) => {
      const t = ((frame / 26 + i * 0.27) % 1);
      return <path key={i} d={`M${66 + i * 24} ${122 + t * 46} l-6 14`} stroke={AIR} strokeWidth="6" strokeLinecap="round" opacity={1 - t} />;
    })}
  </Kotak>
);

export const TunasPenggaris: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="130" y="30" width="34" height="150" rx="6" fill={EMAS} />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} x="130" y={44 + i * 20} width={i % 2 ? 12 : 20} height="4" rx="2" fill="#B87A0E" />
    ))}
    <path d="M40 170 C60 160 110 160 120 170 Z" fill={TANAH} />
    <path d="M80 166 L80 96" stroke={LIMAU_TEKAN} strokeWidth="8" strokeLinecap="round" />
    <path d="M80 128 C54 128 42 108 48 88 C70 90 80 108 80 128 Z" fill={LIMAU} />
    <path d="M80 112 C106 112 118 92 112 72 C90 74 80 92 80 112 Z" fill={LIMAU_TEKAN} />
  </Kotak>
);

export const AwanMatahari: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <circle cx="120" cy="70" r="36" fill={EMAS} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return <path key={i} d={`M${120 + Math.cos(a) * 46} ${70 + Math.sin(a) * 46} L${120 + Math.cos(a) * 58} ${70 + Math.sin(a) * 58}`} stroke={EMAS} strokeWidth="7" strokeLinecap="round" />;
    })}
    <path d="M44 156 C20 156 18 124 42 120 C44 94 80 88 94 108 C106 88 146 96 140 126 C162 128 160 156 138 156 Z" fill={PUTIH} stroke={ABU} strokeWidth="4" />
  </Kotak>
);

export const LabelHarga: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M30 90 L90 30 L170 30 L170 110 L110 170 Z" fill={ORANYE} transform="rotate(8 100 100)" />
    <circle cx="140" cy="60" r="12" fill={PUTIH} transform="rotate(8 100 100)" />
    <text x="96" y="122" textAnchor="middle" fontFamily="Outfit" fontWeight={800} fontSize="40" fill={PUTIH} transform="rotate(-37 96 112)">
      Rp
    </text>
  </Kotak>
);

export const Kamera: React.FC<{ ukuran?: number; kilat?: number }> = ({ ukuran = 160, kilat = 0 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="22" y="60" width="156" height="112" rx="20" fill={HIJAU} />
    <path d="M66 60 L80 38 L120 38 L134 60 Z" fill={HIJAU} />
    <circle cx="100" cy="116" r="38" fill={PUTIH} />
    <circle cx="100" cy="116" r="28" fill={LIMAU} />
    <circle cx="90" cy="106" r="8" fill={PUTIH} opacity="0.7" />
    <rect x="146" y="74" width="18" height="10" rx="5" fill={ORANYE} />
    {kilat > 0 ? <circle cx="155" cy="79" r={20 + kilat * 30} fill={PUTIH} opacity={(1 - kilat) * 0.9} /> : null}
  </Kotak>
);

export const BalonObrolan: React.FC<{ ukuran?: number; online?: boolean }> = ({ ukuran = 160, online = true }) => (
  <Kotak ukuran={ukuran}>
    <path d="M30 40 L170 40 C178 40 184 46 184 54 L184 126 C184 134 178 140 170 140 L80 140 L50 168 L54 140 L30 140 C22 140 16 134 16 126 L16 54 C16 46 22 40 30 40 Z" fill={DAUN} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={70 + i * 30} cy="90" r="9" fill={PUTIH} />
    ))}
    {online ? (
      <g>
        <circle cx="168" cy="44" r="18" fill={PUTIH} />
        <circle cx="168" cy="44" r="12" fill={LIMAU} />
      </g>
    ) : null}
  </Kotak>
);

export const BotolSemprotCoret: React.FC<{ ukuran?: number; coret?: number }> = ({ ukuran = 160, coret = 1 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="64" y="80" width="72" height="100" rx="16" fill="#B9C6CF" />
    <rect x="80" y="56" width="40" height="30" rx="6" fill="#8A96A3" />
    <path d="M80 56 L60 40 L120 40 L120 56 Z" fill="#6B7383" />
    <rect x="76" y="112" width="48" height="34" rx="8" fill={PUTIH} />
    <g opacity={coret}>
      <Coret />
    </g>
  </Kotak>
);

export const PinPeta: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <ellipse cx="100" cy="174" rx="40" ry="10" fill="#CFE6A6" />
    <path d="M100 176 C70 136 50 112 50 82 C50 54 72 32 100 32 C128 32 150 54 150 82 C150 112 130 136 100 176 Z" fill={ORANYE} />
    <circle cx="100" cy="82" r="22" fill={PUTIH} />
  </Kotak>
);

export const TombolPutar: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="20" y="40" width="160" height="120" rx="20" fill={DAUN} />
    <circle cx="100" cy="100" r="38" fill={PUTIH} />
    <path d="M90 80 L122 100 L90 120 Z" fill={LIMAU_TEKAN} />
  </Kotak>
);

export const SinyalCoret: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={36 + i * 30} y={150 - i * 28} width="20" height={30 + i * 28} rx="6" fill={ABU} />
    ))}
    <Coret />
    <g transform="translate(150 150)">
      <circle r="28" fill={LIMAU} />
      <path d="M-12 0 L-3 10 L14 -10" stroke={PUTIH} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </Kotak>
);

export const IkonAplikasi: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="36" y="36" width="128" height="128" rx="32" fill={LIMAU} />
    <path d="M100 136 L100 100" stroke={PUTIH} strokeWidth="10" strokeLinecap="round" />
    <path d="M100 104 C76 104 64 88 68 68 C90 68 100 84 100 104 Z" fill={PUTIH} />
    <path d="M100 104 C124 104 136 88 132 68 C110 68 100 84 100 104 Z" fill={PUTIH} opacity="0.85" />
  </Kotak>
);

export const Lonceng: React.FC<{ ukuran?: number; goyang?: number }> = ({ ukuran = 160, goyang = 0 }) => (
  <Kotak ukuran={ukuran}>
    <g transform={`rotate(${goyang * 12} 100 40)`}>
      <path d="M56 140 L56 96 C56 70 76 50 100 50 C124 50 144 70 144 96 L144 140 L156 154 L44 154 Z" fill={EMAS} />
      <circle cx="100" cy="166" r="12" fill="#D98A10" />
      <rect x="94" y="34" width="12" height="20" rx="6" fill="#D98A10" />
    </g>
    <circle cx="150" cy="56" r="18" fill={ORANYE} />
  </Kotak>
);

export const GembokHp: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="52" y="20" width="96" height="164" rx="18" fill={HIJAU} />
    <rect x="60" y="34" width="80" height="136" rx="10" fill="#26313F" />
    <rect x="68" y="50" width="64" height="26" rx="8" fill={LIMAU} />
    <path d="M86 116 L86 104 C86 96 92 90 100 90 C108 90 114 96 114 104 L114 116" stroke={PUTIH} strokeWidth="6" fill="none" />
    <rect x="80" y="114" width="40" height="32" rx="7" fill={PUTIH} />
  </Kotak>
);

/** Matahari berganti bulan; `t` 0 = matahari, 1 = bulan. */
export const MatahariBulan: React.FC<{ ukuran?: number; t?: number }> = ({ ukuran = 160, t = 0 }) => (
  <Kotak ukuran={ukuran}>
    <circle cx="100" cy="96" r="70" fill={t > 0.5 ? '#26313F' : '#FFF5E0'} />
    <g opacity={1 - t} transform={`rotate(${t * 90} 100 96)`}>
      <circle cx="100" cy="96" r="30" fill={EMAS} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <path key={i} d={`M${100 + Math.cos(a) * 40} ${96 + Math.sin(a) * 40} L${100 + Math.cos(a) * 52} ${96 + Math.sin(a) * 52}`} stroke={EMAS} strokeWidth="7" strokeLinecap="round" />;
      })}
    </g>
    <g opacity={t}>
      <path d="M118 60 C90 62 72 86 78 112 C84 136 112 148 134 138 C104 132 94 92 118 60 Z" fill="#F4F7EF" />
      <circle cx="70" cy="70" r="4" fill="#F4F7EF" />
      <circle cx="140" cy="100" r="3" fill="#F4F7EF" />
    </g>
  </Kotak>
);

/** Jari menggeser kartu; `t` 0..1 posisi geser. */
export const JariGeser: React.FC<{ ukuran?: number; t?: number }> = ({ ukuran = 160, t = 0 }) => (
  <Kotak ukuran={ukuran}>
    <rect x={30 + t * 40} y="40" width="110" height="64" rx="14" fill={LIMAU} />
    <rect x={44 + t * 40} y="58" width="60" height="9" rx="4" fill={PUTIH} />
    <rect x={44 + t * 40} y="76" width="40" height="9" rx="4" fill={PUTIH} opacity="0.7" />
    <path d="M40 130 L150 130" stroke={ABU} strokeWidth="6" strokeLinecap="round" strokeDasharray="4 14" />
    <g transform={`translate(${70 + t * 60} 112)`}>
      <path d="M0 0 L0 -36 C0 -44 12 -44 12 -36 L12 6 L26 2 C34 0 40 8 36 16 L22 52 L-10 52 L-22 24 C-26 14 -14 8 -8 16 Z" fill="#E7B48A" />
    </g>
  </Kotak>
);

export const LencanaCentang: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M100 22 L120 36 L144 34 L152 58 L172 72 L164 96 L172 120 L152 134 L144 158 L120 156 L100 170 L80 156 L56 158 L48 134 L28 120 L36 96 L28 72 L48 58 L56 34 L80 36 Z" fill={LIMAU} />
    <path d="M70 98 L92 120 L132 76" stroke={PUTIH} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Kotak>
);

export const GembokAkun: React.FC<{ ukuran?: number; buka?: number }> = ({ ukuran = 160, buka = 0 }) => (
  <Kotak ukuran={ukuran}>
    <path d={`M66 92 L66 64 C66 44 82 30 100 30 C118 30 134 44 134 64 L134 ${92 - buka * 26}`} stroke="#6B7383" strokeWidth="14" fill="none" strokeLinecap="round" />
    <rect x="44" y="88" width="112" height="90" rx="18" fill={DAUN} />
    <circle cx="100" cy="124" r="12" fill={PUTIH} />
    <rect x="95" y="128" width="10" height="24" rx="5" fill={PUTIH} />
  </Kotak>
);

export const PanahPutar: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <circle cx="100" cy="100" r="72" fill="#EEF8DF" />
    <path d="M140 118 C132 146 104 160 78 152 C52 144 38 116 46 90 C54 64 82 50 108 56" stroke={DAUN} strokeWidth="14" fill="none" strokeLinecap="round" />
    <path d="M100 36 L130 60 L98 80 Z" fill={DAUN} />
  </Kotak>
);

export const BukuResep: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M20 60 C50 50 80 54 100 68 L100 176 C80 162 50 158 20 168 Z" fill={KREM} stroke={ABU} strokeWidth="4" />
    <path d="M180 60 C150 50 120 54 100 68 L100 176 C120 162 150 158 180 168 Z" fill={PUTIH} stroke={ABU} strokeWidth="4" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x="34" y={88 + i * 22} width="50" height="8" rx="4" fill={ABU} />
    ))}
    <path d="M140 140 L140 104" stroke={LIMAU_TEKAN} strokeWidth="6" strokeLinecap="round" />
    <path d="M140 116 C122 116 114 102 118 88 C134 90 140 102 140 116 Z" fill={LIMAU} />
    <path d="M140 108 C158 108 166 94 162 80 C146 82 140 94 140 108 Z" fill={LIMAU_TEKAN} />
    <rect x="128" y="24" width="18" height="50" rx="4" fill={ORANYE} />
  </Kotak>
);

export const Toko: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <rect x="34" y="84" width="132" height="96" rx="8" fill={PUTIH} stroke={ABU} strokeWidth="4" />
    <path d="M24 84 L40 40 L160 40 L176 84 Z" fill={ORANYE} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${24 + i * 38} 84 C${24 + i * 38} 100 ${62 + i * 38} 100 ${62 + i * 38} 84`} fill={i % 2 ? PUTIH : '#F9C9A9'} />
    ))}
    <rect x="84" y="120" width="34" height="60" rx="6" fill={TANAH} />
    <rect x="46" y="116" width="28" height="26" rx="5" fill="#EAF4F8" />
  </Kotak>
);

export const Cangkul: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M60 176 L140 40" stroke={TANAH} strokeWidth="14" strokeLinecap="round" />
    <path d="M124 30 L176 52 L160 86 L114 62 Z" fill="#8A96A3" />
  </Kotak>
);

export const KeranjangSayur: React.FC<{ ukuran?: number }> = ({ ukuran = 160 }) => (
  <Kotak ukuran={ukuran}>
    <path d="M62 86 C62 50 138 50 138 86" stroke={TANAH} strokeWidth="9" fill="none" />
    <circle cx="78" cy="82" r="22" fill="#E5484D" />
    <path d="M110 92 C96 70 106 46 126 40 C138 60 128 84 110 92 Z" fill={LIMAU} />
    <path d="M124 94 C120 70 140 56 160 60 C160 80 144 94 124 94 Z" fill={LIMAU_TEKAN} />
    <path d="M30 90 L170 90 L156 176 L44 176 Z" fill="#C1874F" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M38 ${110 + i * 22} L162 ${110 + i * 22}`} stroke="#9A6234" strokeWidth="4" />
    ))}
  </Kotak>
);

import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HURUF_OUTFIT, Kotak, LEBAR_VIDEO, TINGGI_VIDEO, TitikFokus } from '../tema';
import { useTransformKamera } from './Kamera';

/**
 * Label fitur di ruang kosong samping perangkat (pengganti KeteranganBawah): baris bab kecil lalu
 * judul pendek yang muncul per kata. Posisi perangkat di layar dihitung dari transformasi kamera
 * yang sama dengan Kamera, sehingga label memudar sebelum sempat menutupi perangkat saat zoom.
 */

const BAB: Record<string, { bab: string; kunci: string }> = {
  S05: { bab: '01 · Kenal', kunci: 'depan' },
  S06: { bab: '02 · Masuk', kunci: 'aman' },
  S07: { bab: '03 · Hitung', kunci: 'impas' },
  S08: { bab: '04 · Rawat', kunci: 'hari' },
  S09: { bab: '05 · Ukur', kunci: 'saran' },
  S10: { bab: '06 · Deteksi', kunci: 'penyakit' },
  S11: { bab: '07 · Tanya', kunci: 'Tanya' },
  S12: { bab: '08 · Jual', kunci: 'Sebelum' },
  S13: { bab: '09 · Temukan', kunci: 'peta,' },
  S14: { bab: '10 · Belajar', kunci: 'tahap' },
  S15: { bab: '11 · Ingat', kunci: 'Web' },
  S16: { bab: '12 · Nyaman', kunci: 'Nyaman' },
  S17: { bab: '13 · Kelola', kunci: 'admin' },
};

const MARGIN = 72;
const LEBAR_KOLOM = 440;
const JARAK_AMAN = 32;

type Mode = 'kiri' | 'atas' | 'bawah';

export const LabelKolom: React.FC<{
  idAdegan: string;
  judul: string;
  titikFokus: TitikFokus[];
  /** Kotak bingkai perangkat (termasuk bezel) dalam koordinat sebelum kamera. */
  perangkat: Kotak[];
}> = ({ idAdegan, judul, titikFokus, perangkat }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { tx, ty, skala } = useTransformKamera(titikFokus);

  // Batas gabungan perangkat sebelum dan sesudah kamera.
  const kiri0 = Math.min(...perangkat.map((p) => p.x));
  const atas0 = Math.min(...perangkat.map((p) => p.y));
  const bawah0 = Math.max(...perangkat.map((p) => p.y + p.h));

  // Mode ditetapkan dari tata letak tanpa zoom supaya label tidak melompat posisi di tengah adegan.
  const mode: Mode = kiri0 >= MARGIN + LEBAR_KOLOM + JARAK_AMAN ? 'kiri' : atas0 >= 150 ? 'atas' : 'bawah';

  const kiriLayar = tx + kiri0 * skala;
  const atasLayar = ty + atas0 * skala;
  const bawahLayar = ty + bawah0 * skala;

  const ruang =
    mode === 'kiri'
      ? kiriLayar - (MARGIN + LEBAR_KOLOM)
      : mode === 'atas'
        ? atasLayar - 96
        : TINGGI_VIDEO - bawahLayar - 96;
  const tampakRuang = interpolate(ruang, [0, JARAK_AMAN], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const keluar = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const masukBab = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 200 } });

  const info = BAB[idAdegan];
  const kata = judul.split(' ');
  const ringkas = mode !== 'kiri';
  const ukuranJudul = ringkas ? 48 : 68;

  const posisi: React.CSSProperties =
    mode === 'kiri'
      ? { left: MARGIN, top: '50%', width: LEBAR_KOLOM, transform: 'translateY(-50%)' }
      : mode === 'atas'
        ? { left: MARGIN, top: 28, width: LEBAR_VIDEO - MARGIN * 2 }
        : { left: MARGIN, bottom: 28, width: LEBAR_VIDEO - MARGIN * 2 };

  return (
    <div
      style={{
        position: 'absolute',
        ...posisi,
        zIndex: 50,
        pointerEvents: 'none',
        fontFamily: HURUF_OUTFIT,
        opacity: keluar * tampakRuang,
        display: 'flex',
        flexDirection: ringkas ? 'row' : 'column',
        alignItems: ringkas ? 'baseline' : 'flex-start',
        gap: ringkas ? 24 : 14,
      }}
    >
      {info ? (
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: '#4E7A12',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: 0.3,
            opacity: masukBab,
            transform: `translateY(${((1 - masukBab) * 10).toFixed(1)}px)`,
            whiteSpace: 'nowrap',
          }}
        >
          {info.bab}
        </div>
      ) : null}
      <div
        style={{
          fontSize: ukuranJudul,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: -1,
          color: '#2E3547',
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: ukuranJudul * 0.26,
        }}
      >
        {kata.map((k, i) => {
          const p = spring({ frame: Math.max(0, frame - 10 - i * 5), fps, config: { damping: 14, mass: 0.6 } });
          return (
            <span
              key={`${k}-${i}`}
              style={{
                display: 'inline-block',
                color: info && k === info.kunci ? '#F27F3D' : undefined,
                opacity: Math.min(1, p * 1.4),
                transform: `translateY(${((1 - p) * 26).toFixed(1)}px) rotate(${((1 - p) * -4).toFixed(2)}deg)`,
              }}
            >
              {k}
            </span>
          );
        })}
      </div>
    </div>
  );
};

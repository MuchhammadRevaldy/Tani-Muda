import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DataJejakFootage, Kotak, LEBAR_VIDEO, PeristiwaJejak, TINGGI_VIDEO, TitikFokus } from '../tema';

export function skalaBawaanAksi(aksi: PeristiwaJejak['aksi']): number {
  switch (aksi) {
    case 'ketik':
      return 2.1;
    case 'tampil':
      return 1.9;
    case 'ketuk':
    case 'klik':
      return 1.7;
    case 'gulir':
    case 'tunggu':
    default:
      return 1.0;
  }
}

/**
 * Ubah daftar peristiwa jejak footage (koordinat CSS viewport) ke koordinat piksel video
 * (video.w / viewport.w), lalu ke koordinat bingkai perangkat di layar komposisi 1920x1080.
 */
export function jejakKeTitikFokus(
  jejak: DataJejakFootage | undefined,
  kotakPerangkatDiLayar: Kotak,
  opsi: {
    playbackRate?: number;
    mulaiDariDetikFootage?: number;
    offsetDetikAdegan?: number;
    batasAkhirDetikAdegan?: number;
    skalaMaks?: number;
  } = {},
): TitikFokus[] {
  if (!jejak || !jejak.peristiwa?.length) return [];
  const rate = opsi.playbackRate ?? 1;
  const trimAwal = opsi.mulaiDariDetikFootage ?? 0;
  const offsetAdegan = opsi.offsetDetikAdegan ?? 0;
  const skalaKeVideoX = jejak.video.w / jejak.viewport.w;
  const skalaKeVideoY = jejak.video.h / jejak.viewport.h;
  const skalaVideoKeLayarX = kotakPerangkatDiLayar.w / jejak.video.w;
  const skalaVideoKeLayarY = kotakPerangkatDiLayar.h / jejak.video.h;

  const hasil: TitikFokus[] = [];
  for (const p of jejak.peristiwa) {
    if (p.t < trimAwal - 0.15) continue;
    const tAdegan = offsetAdegan + Math.max(0, (p.t - trimAwal) / rate);
    if (opsi.batasAkhirDetikAdegan !== undefined && tAdegan > opsi.batasAkhirDetikAdegan - 0.25) {
      continue;
    }
    const selesaiAdegan =
      p.selesai !== undefined
        ? offsetAdegan + Math.max(0, (p.selesai - trimAwal) / rate)
        : undefined;

    const vx = p.kotak.x * skalaKeVideoX;
    const vy = p.kotak.y * skalaKeVideoY;
    const vw = p.kotak.w * skalaKeVideoX;
    const vh = p.kotak.h * skalaKeVideoY;

    const kotakLayar: Kotak = {
      x: kotakPerangkatDiLayar.x + vx * skalaVideoKeLayarX,
      y: kotakPerangkatDiLayar.y + vy * skalaVideoKeLayarY,
      w: vw * skalaVideoKeLayarX,
      h: vh * skalaVideoKeLayarY,
    };

    const skalaMentah = skalaBawaanAksi(p.aksi);
    const skala = opsi.skalaMaks ? Math.min(opsi.skalaMaks, skalaMentah) : skalaMentah;
    hasil.push({
      t: tAdegan,
      selesai: selesaiAdegan,
      kotak: kotakLayar,
      skala,
      label: p.label,
    });
  }
  return hasil;
}

interface SimpulKamera {
  tMulaiGerak: number;
  cx: number;
  cy: number;
  skala: number;
}

function bangunSimpul(
  titikFokus: TitikFokus[],
  lebar: number,
  tinggi: number,
  durasiAdeganDtk: number,
): SimpulKamera[] {
  if (!titikFokus.length) return [];
  const urut = [...titikFokus].sort((a, b) => a.t - b.t);
  const simpul: SimpulKamera[] = [];
  let akhirTahanSebelumnya = 0;

  for (let i = 0; i < urut.length; i++) {
    const p = urut[i];
    const cx = p.kotak.x + p.kotak.w / 2;
    const cy = p.kotak.y + p.kotak.h / 2;
    const tMulaiGerak = Math.max(0, p.t - 0.5);
    const tAkhirAksi = Math.max(p.t + 0.45, (p.selesai ?? p.t) + 0.55);

    if (i > 0) {
      const jarak = p.t - akhirTahanSebelumnya;
      if (jarak > 2.5) {
        // Mundur pelan ke skala 1 di antara dua aksi yang berjauhan (> 2,5 dtk).
        simpul.push({
          tMulaiGerak: akhirTahanSebelumnya + 0.25,
          cx: lebar / 2,
          cy: tinggi / 2,
          skala: 1,
        });
      }
    }

    simpul.push({
      tMulaiGerak,
      cx,
      cy,
      skala: Math.max(1, p.skala),
    });
    akhirTahanSebelumnya = tAkhirAksi;
  }

  // Kembalikan kamera dengan lembut menjelang akhir adegan bila waktu tersisa cukup.
  if (durasiAdeganDtk - akhirTahanSebelumnya > 1.8) {
    simpul.push({
      tMulaiGerak: akhirTahanSebelumnya + 0.35,
      cx: lebar / 2,
      cy: tinggi / 2,
      skala: 1,
    });
  }

  return simpul;
}

interface KameraProps {
  titikFokus: TitikFokus[];
  lebar?: number;
  tinggi?: number;
  children: React.ReactNode;
}

/**
 * Transformasi kamera (geser lalu skala dari titik 0,0) pada frame aktif. Dipakai Kamera dan oleh
 * label kolom untuk tahu di mana perangkat tampil, supaya label tidak pernah menutupinya.
 */
export function useTransformKamera(
  titikFokus: TitikFokus[],
  lebar: number = LEBAR_VIDEO,
  tinggi: number = TINGGI_VIDEO,
): { tx: number; ty: number; skala: number } {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const durasiAdeganDtk = durationInFrames / fps;

  const simpul = useMemo(
    () => bangunSimpul(titikFokus, lebar, tinggi, durasiAdeganDtk),
    [titikFokus, lebar, tinggi, durasiAdeganDtk],
  );

  let cx = lebar / 2;
  let cy = tinggi / 2;
  let skala = 1;

  let prevCx = lebar / 2;
  let prevCy = tinggi / 2;
  let prevSkala = 1;

  for (const s of simpul) {
    const fMulai = Math.round(s.tMulaiGerak * fps);
    const progres =
      frame < fMulai
        ? 0
        : spring({
            frame: frame - fMulai,
            fps,
            config: { damping: 200, mass: 0.9, stiffness: 110 },
          });
    cx += (s.cx - prevCx) * progres;
    cy += (s.cy - prevCy) * progres;
    skala += (s.skala - prevSkala) * progres;
    prevCx = s.cx;
    prevCy = s.cy;
    prevSkala = s.skala;
  }

  const sAman = Math.max(1, skala);
  const txIdeal = lebar / 2 - cx * sAman;
  const tyIdeal = tinggi / 2 - cy * sAman;

  // Clamp ketat agar kamera tidak pernah menampilkan area di luar konten [0..lebar] x [0..tinggi].
  const tx = Math.min(0, Math.max(lebar * (1 - sAman), txIdeal));
  const ty = Math.min(0, Math.max(tinggi * (1 - sAman), tyIdeal));

  return { tx, ty, skala: sAman };
}

export const Kamera: React.FC<KameraProps> = ({
  titikFokus,
  lebar = LEBAR_VIDEO,
  tinggi = TINGGI_VIDEO,
  children,
}) => {
  const { tx, ty, skala: sAman } = useTransformKamera(titikFokus, lebar, tinggi);

  return (
    <div
      style={{
        position: 'relative',
        width: lebar,
        height: tinggi,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: lebar,
          height: tinggi,
          transformOrigin: '0 0',
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sAman.toFixed(4)})`,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
};

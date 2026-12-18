import React from 'react';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from 'remotion';
import { AdeganView, PetaAsetTersedia } from './AdeganView';
import { STORYBOARD } from './storyboard';
import { DURASI_TRANSISI_FRAME, FPS, WARNA } from './tema';

export interface RincianDurasiAdegan {
  id: string;
  durasiFrame: number;
  jalurSuara: string | null;
  durasiSuaraDtk: number | null;
}

export type DemoTaniMudaProps = {
  /** Bila true (bawaan), durasi tiap adegan mengikuti durasi voice over yang ada ("video mengikuti voice over") */
  ikutiSuara?: boolean;
  rincianAdegan?: RincianDurasiAdegan[];
  asetTersedia?: PetaAsetTersedia;
};

export const DemoTaniMuda: React.FC<DemoTaniMudaProps> = ({
  rincianAdegan,
  asetTersedia,
}) => {
  const { durationInFrames, fps } = useVideoConfig();

  const petaAset: PetaAsetTersedia = asetTersedia ?? {
    berkasPublik: {},
    jejakFootage: {},
  };

  const daftarDurasi: RincianDurasiAdegan[] =
    rincianAdegan && rincianAdegan.length === STORYBOARD.length
      ? rincianAdegan
      : STORYBOARD.map((a) => ({
          id: a.id,
          durasiFrame: Math.round(a.durasiMinimal * FPS),
          jalurSuara: null,
          durasiSuaraDtk: null,
        }));

  // Hitung rentang frame global di mana narasi suara aktif untuk ducking musik latar opsional
  const rentangSuaraGlobal: [number, number][] = [];
  let kursorGlobal = 0;
  for (let i = 0; i < daftarDurasi.length; i++) {
    const r = daftarDurasi[i];
    if (r.jalurSuara && r.durasiSuaraDtk) {
      const mulai = kursorGlobal + 6;
      const akhir = mulai + Math.round(r.durasiSuaraDtk * fps);
      rentangSuaraGlobal.push([mulai, akhir]);
    }
    kursorGlobal += r.durasiFrame - (i < daftarDurasi.length - 1 ? DURASI_TRANSISI_FRAME : 0);
  }

  const adaMusik = Boolean(petaAset.berkasPublik['musik.mp3']);

  return (
    <AbsoluteFill style={{ backgroundColor: WARNA.latarGelap }}>
      {adaMusik ? (
        <Audio
          src={staticFile('musik.mp3')}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, fps], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, durationInFrames - 2 * fps), durationInFrames],
              [1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            const sedangBicara = rentangSuaraGlobal.some(
              ([m, a]) => f >= m - 8 && f <= a + 8,
            );
            const dasar = sedangBicara ? 0.05 : 0.12;
            return dasar * fadeIn * fadeOut;
          }}
        />
      ) : null}

      <TransitionSeries>
        {STORYBOARD.map((adegan, idx) => {
          const info = daftarDurasi[idx];
          const durasiFrame = info?.durasiFrame ?? Math.round(adegan.durasiMinimal * FPS);
          const jenisTransisi = adegan.transisiBerikutnya;

          return (
            <React.Fragment key={adegan.id}>
              <TransitionSeries.Sequence durationInFrames={durasiFrame}>
                <AbsoluteFill>
                  <AdeganView adegan={adegan} asetTersedia={petaAset} />
                  {info?.jalurSuara ? (
                    <Sequence from={6} layout="none">
                      <Audio src={staticFile(info.jalurSuara)} />
                    </Sequence>
                  ) : null}
                </AbsoluteFill>
              </TransitionSeries.Sequence>

              {idx < STORYBOARD.length - 1 && jenisTransisi ? (
                <TransitionSeries.Transition
                  presentation={
                    jenisTransisi === 'slide'
                      ? slide({ direction: 'from-right' })
                      : fade()
                  }
                  timing={linearTiming({ durationInFrames: DURASI_TRANSISI_FRAME })}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

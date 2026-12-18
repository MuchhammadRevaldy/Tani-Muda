import React from 'react';
import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { CalculateMetadataFunction, Composition, getStaticFiles, staticFile } from 'remotion';
import { DemoTaniMuda, DemoTaniMudaProps, RincianDurasiAdegan } from './DemoTaniMuda';
import { STORYBOARD } from './storyboard';
import { DataJejakFootage, DURASI_TRANSISI_FRAME, FPS, LEBAR_VIDEO, TINGGI_VIDEO } from './tema';

const DAFTAR_ID_FOOTAGE = [
  'landing',
  'daftar-otp',
  'hitung-modal',
  'beranda',
  'ukur-ph',
  'deteksi',
  'asisten',
  'pembeli-pesan',
  'petani-ambil',
  'kiriman-cair',
  'stok-peta-chat',
  'belajar',
  'pengingat',
  'tema-navbar',
  'admin',
  'akun-nonaktif',
];

const hitungMetadataDemo: CalculateMetadataFunction<DemoTaniMudaProps> = async ({ props }) => {
  const berkasStatis = getStaticFiles();
  const berkasPublik: Record<string, boolean> = {};
  for (const b of berkasStatis) {
    const namaBersih = b.name.replace(/\\/g, '/').replace(/^\/+/, '');
    berkasPublik[namaBersih] = true;
  }

  // Muat seluruh berkas jejak footage JSON yang tersedia di public/footage/
  const jejakFootage: Record<string, DataJejakFootage> = {};
  await Promise.all(
    DAFTAR_ID_FOOTAGE.map(async (id) => {
      const jalur = `footage/${id}.json`;
      if (!berkasPublik[jalur]) return;
      try {
        const res = await fetch(staticFile(jalur));
        if (res.ok) {
          jejakFootage[id] = (await res.json()) as DataJejakFootage;
        }
      } catch {
        // Abaikan bila berkas JSON belum tersedia agar Studio tetap berjalan tanpa galat
      }
    }),
  );

  const ikutiSuara = props.ikutiSuara !== false;
  const rincianAdegan: RincianDurasiAdegan[] = [];

  for (const adegan of STORYBOARD) {
    const kandidatMp3 = `suara/${adegan.id}.mp3`;
    const kandidatWav = `suara/${adegan.id}.wav`;
    const jalurSuara = berkasPublik[kandidatMp3]
      ? kandidatMp3
      : berkasPublik[kandidatWav]
        ? kandidatWav
        : null;

    let durasiSuaraDtk: number | null = null;
    if (jalurSuara) {
      try {
        durasiSuaraDtk = await getAudioDurationInSeconds(staticFile(jalurSuara));
      } catch {
        durasiSuaraDtk = null;
      }
    }

    let durasiDtk: number;
    if (durasiSuaraDtk !== null) {
      durasiDtk = ikutiSuara
        ? durasiSuaraDtk + adegan.bantalanSuara
        : Math.max(adegan.durasiMinimal, durasiSuaraDtk + 0.8);
    } else {
      durasiDtk = adegan.durasiMinimal;
    }

    const durasiFrame = Math.max(FPS, Math.round(durasiDtk * FPS));
    rincianAdegan.push({
      id: adegan.id,
      durasiFrame,
      jalurSuara,
      durasiSuaraDtk,
    });
  }

  const jumlahTransisi = Math.max(0, STORYBOARD.length - 1);
  const totalFrame =
    rincianAdegan.reduce((jum, r) => jum + r.durasiFrame, 0) -
    jumlahTransisi * DURASI_TRANSISI_FRAME;

  return {
    durationInFrames: Math.max(FPS, totalFrame),
    fps: FPS,
    width: LEBAR_VIDEO,
    height: TINGGI_VIDEO,
    props: {
      ...props,
      rincianAdegan,
      asetTersedia: {
        berkasPublik,
        jejakFootage,
      },
    },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DemoTaniMuda"
      component={DemoTaniMuda}
      durationInFrames={300 * FPS}
      fps={FPS}
      width={LEBAR_VIDEO}
      height={TINGGI_VIDEO}
      defaultProps={{
        ikutiSuara: true,
      }}
      calculateMetadata={hitungMetadataDemo}
    />
  );
};

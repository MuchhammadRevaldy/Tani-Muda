import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { frameKata } from '../data/kata';
import { NAMA_TIM } from '../storyboard';
import { HURUF_OUTFIT } from '../tema';
import { BukuTunas, Gembor, Kalkulator } from '../teaser/ilustrasi/Benda3';
import { TandaTanya, TanamanTumbuh } from '../teaser/ilustrasi/Benda';
import { Truk } from '../teaser/ilustrasi/Benda2';
import { BukuTanya, Kalender, KalkulatorTanya, KeranjangSayur, Timbangan } from '../teaser/ilustrasi/Benda4';
import { IkonTani } from '../teaser/IkonTani';
import { Sosok } from '../teaser/ilustrasi/Sosok';
import { LogoAsli, type BagianLogo } from '../teaser/LogoAsli';
import { JudulKata, LabelIlustrasi, LatarTenang, Muncul, SubtitelNarasi, TENANG, kataJudul } from '../teaser/Panggung';

/**
 * Intro S01–S04 dan penutup S19 versi bergambar: setiap frasa kunci memunculkan satu objek
 * tepat saat diucapkan (waktu dari src/data/kata-suara.json), di atas latar tenang.
 */

const klem = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Logo dirakit per bagian mulai frame `f0`. */
const LogoRakit: React.FC<{ f0: number; ukuran: number; idPrefix: string }> = ({ f0, ukuran, idPrefix }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const urutan: [BagianLogo, number, number, number][] = [
    ['tanah', 0, 40, 0],
    ['batang', 4, 50, 0],
    ['daunKiri', 9, -60, -40],
    ['daunKanan', 13, 60, 40],
    ['kilapKiri', 20, 0, 0],
    ['kilapKanan', 22, 0, 0],
  ];
  const geser: Partial<Record<BagianLogo, { x: number; y: number; putar: number; skala: number; o: number }>> = {};
  for (const [b, tunda, dx, putar] of urutan) {
    const p = frame < f0 + tunda ? 0 : spring({ frame: frame - f0 - tunda, fps, config: { damping: 12, mass: 0.7 } });
    geser[b] = { x: dx * (1 - p), y: (b === 'tanah' ? 20 : 30) * (1 - p), putar: putar * (1 - p), skala: 0.4 + 0.6 * p, o: Math.min(1, p * 1.5) };
  }
  return <LogoAsli ukuran={ukuran} geser={geser} idPrefix={idPrefix} />;
};

const Kartu: React.FC<{ children: React.ReactNode; label: string; gelap?: boolean }> = ({ children, label, gelap }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    {children}
    <LabelIlustrasi teks={label} gelap={gelap} />
  </div>
);

// ---------------------------------------------------------------- S01

export const PembukaBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const fTani = frameKata('S01', 'Tani Muda');
  const fAnak = frameKata('S01', 'anak muda');
  const fBelajar = frameKata('S01', 'belajar');
  const fJual = frameKata('S01', 'menjual');
  const masukSosok = interpolate(frame, [fAnak - 4, fAnak + 18], [-420, 0], klem);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang gelap ikon={['daun']} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <LogoRakit f0={fTani - 6} ukuran={180} idPrefix="logo-s01" />
        <Muncul frame={fTani + 8} ayun={false}>
          <div style={{ fontSize: 40, fontWeight: 800, color: TENANG.teksGelap, letterSpacing: -0.5 }}>Tani Muda</div>
        </Muncul>
        <div style={{ marginTop: 12 }}>
          <JudulKata kata={kataJudul('S01', 'Teman anak muda bertani', ['bertani'], fTani + 20)} ukuran={80} warna={TENANG.teksGelap} rata="center" />
        </div>
      </div>

      <div style={{ position: 'absolute', left: 300, bottom: 150, transform: `translateX(${masukSosok}px)`, opacity: frame < fAnak - 4 ? 0 : 1 }}>
        <Sosok gaya="muda" tinggi={360} lambai={Math.sin(frame / 9) * 14 * (frame > fAnak ? 1 : 0)} />
      </div>
      <Muncul frame={fBelajar} style={{ position: 'absolute', left: 760, bottom: 180 }}>
        <Kartu label="Belajar" gelap>
          <BukuTunas lebar={300} tumbuh={interpolate(frame, [fBelajar, fBelajar + 24], [0, 1], klem)} />
        </Kartu>
      </Muncul>
      <Muncul frame={fJual} style={{ position: 'absolute', left: 1240, bottom: 160 }}>
        <Kartu label="Menjual panen" gelap>
          <KeranjangSayur ukuran={260} />
        </Kartu>
      </Muncul>
      <SubtitelNarasi adegan="S01" gelap bawah={40} />
    </div>
  );
};

// ---------------------------------------------------------------- S02

const SosokKecil: React.FC<{ warna: string; o: number }> = ({ warna, o }) => (
  <svg viewBox="0 0 20 28" width={30} height={42} style={{ opacity: o }}>
    <circle cx="10" cy="6" r="5" fill={warna} />
    <path d="M2 27 C2 16 18 16 18 27 Z" fill={warna} />
  </svg>
);

export const AngkaBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const fSensus = frameKata('S02', 'Sensus');
  const fAngka = frameKata('S02', 'hanya');
  const fUsia = frameKata('S02', 'berusia');
  const fSedikit = frameKata('S02', 'semakin');
  const naik = interpolate(frame, [fAngka, fAngka + 45], [0, 21.93], { ...klem, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const kedip = frame > fSedikit ? (Math.sin((frame - fSedikit) / 3) > 0 ? 1 : 0.45) : 1;
  const pudar = interpolate(frame, [fSedikit + 10, fSedikit + 30], [0, 1], klem);

  // 22 sosok muda tersebar di kisi; 7 di antaranya memudar saat "semakin sedikit".
  const muda = new Set([3, 8, 14, 17, 22, 29, 31, 36, 42, 47, 53, 58, 61, 66, 72, 75, 81, 84, 88, 93, 96, 99]);
  const hilang = new Set([8, 29, 47, 61, 75, 88, 96]);

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang ikon={['benih']} />
      <div style={{ position: 'absolute', left: 150, top: 230, width: 760 }}>
        <Muncul frame={fSensus} ayun={false}>
          <div style={{ fontSize: 26, fontWeight: 600, color: TENANG.limauTua }}>Sensus Pertanian 2023</div>
        </Muncul>
        <div style={{ fontSize: 210, fontWeight: 800, letterSpacing: -6, color: TENANG.teks, lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: frame < fAngka ? 0 : 1 }}>
          {naik.toFixed(2).replace('.', ',')}
          <span style={{ color: TENANG.oranye }}>%</span>
        </div>
        <Muncul frame={fUsia} ayun={false}>
          <div style={{ fontSize: 44, fontWeight: 700, color: TENANG.teks, marginTop: 10 }}>
            petani berusia <span style={{ color: TENANG.limauTua }}>19–39 tahun</span>
          </div>
        </Muncul>
        <Muncul frame={fSedikit} ayun={false}>
          <div style={{ fontSize: 52, fontWeight: 800, color: TENANG.oranye, marginTop: 26 }}>Petani muda semakin sedikit</div>
        </Muncul>
        <div style={{ fontSize: 22, color: TENANG.pendukung, marginTop: 30, opacity: frame < fSensus ? 0 : 1 }}>Sumber: Sensus Pertanian 2023, BPS</div>
      </div>
      <div style={{ position: 'absolute', left: 1060, top: 190, display: 'grid', gridTemplateColumns: 'repeat(10, 52px)', gridAutoRows: '58px' }}>
        {Array.from({ length: 100 }, (_, i) => {
          const tunda = fSensus + (i % 10) + Math.floor(i / 10) * 2;
          const o = interpolate(frame, [tunda, tunda + 8], [0, 1], klem);
          const isMuda = muda.has(i) && frame >= fAngka + 10;
          const o2 = isMuda && hilang.has(i) ? 1 - pudar * 0.85 : 1;
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>
              <SosokKecil warna={isMuda ? '#86C232' : '#C9CFD8'} o={o * o2 * (isMuda ? kedip : 1)} />
            </div>
          );
        })}
      </div>
      <SubtitelNarasi adegan="S02" />
    </div>
  );
};

// ---------------------------------------------------------------- S03

export const MasalahBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const fKenapa = frameKata('S03', 'Kenapa');
  const objek = [
    { f: frameKata('S03', 'Pengetahuan'), label: 'Pengetahuan terbatas', x: 300, y: 330, isi: <BukuTanya ukuran={200} /> },
    { f: frameKata('S03', 'Modal'), label: 'Modal tak terukur', x: 610, y: 150, isi: <KalkulatorTanya ukuran={200} /> },
    {
      f: frameKata('S03', 'Jadwal'),
      label: 'Jadwal terlupa',
      x: 1110,
      y: 150,
      isi: <Kalender ukuran={200} lepas={interpolate(frame, [frameKata('S03', 'terlupa'), frameKata('S03', 'terlupa') + 20], [0, 1], klem)} />,
    },
    {
      f: frameKata('S03', 'pasar'),
      label: 'Pasar tak pasti',
      x: 1400,
      y: 330,
      isi: (
        <div style={{ position: 'relative', width: 240, height: 200 }}>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>
            <Timbangan ukuran={190} miring={interpolate(frame, [frameKata('S03', 'pasar'), frameKata('S03', 'pasar') + 20], [0, 0.8], klem)} />
          </div>
          <Muncul frame={frameKata('S03', 'tengkulak')} style={{ position: 'absolute', left: 120, top: 120 }}>
            <Truk lebar={150} roda={frame / 4} />
          </Muncul>
        </div>
      ),
    },
  ];
  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang ikon={['cangkul']} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 56, display: 'flex', justifyContent: 'center' }}>
        <JudulKata kata={kataJudul('S03', 'Empat ketidakpastian sekaligus', ['ketidakpastian'])} ukuran={64} rata="center" />
      </div>
      <Muncul frame={fKenapa} style={{ position: 'absolute', left: 860, top: 360 }}>
        <div style={{ position: 'relative' }}>
          <Sosok gaya="muda" tinggi={420} />
          <div style={{ position: 'absolute', left: 150, top: -40 }}>
            <TandaTanya tinggi={110} p={interpolate(frame, [fKenapa, fKenapa + 20], [0, 1], klem)} />
          </div>
        </div>
      </Muncul>
      {objek.map((o) => (
        <Muncul key={o.label} frame={o.f} style={{ position: 'absolute', left: o.x, top: o.y }}>
          <Kartu label={o.label}>{o.isi}</Kartu>
        </Muncul>
      ))}
      <SubtitelNarasi adegan="S03" />
    </div>
  );
};

// ---------------------------------------------------------------- S04

/**
 * Siklus gaya teaser (video/src/v2/shot/A04.tsx): jalur tanah berbentuk putaran tergambar,
 * ilustrasi lepas tanpa kotak di empat titik, label besar menjadi oranye saat diucapkan,
 * lalu benih dari panen jatuh kembali ke awal jalur.
 */
export const SolusiBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenjawab = frameKata('S04', 'menjawab');
  const fJual = frameKata('S04', 'jual');
  const fTagline = frameKata('S04', 'bertani');
  const fKata = ['belajar', 'hitung', 'rawat', 'jual'].map((k) => frameKata('S04', k));
  const aktif = fKata.reduce((a, f, i) => (frame >= f ? i : a), -1);
  const jalur = interpolate(frame, [fMenjawab, fKata[0]], [0, 1], klem);
  const benihJatuh = interpolate(frame, [fJual + 24, fJual + 50], [0, 1], klem);
  const POS = [
    { nama: 'Belajar', x: 520, y: 430 },
    { nama: 'Hitung', x: 1400, y: 430 },
    { nama: 'Rawat', x: 1400, y: 760 },
    { nama: 'Jual', x: 520, y: 760 },
  ];
  const loop = 'M520 470 C 820 300, 1100 300, 1400 470 C 1640 600, 1640 700, 1400 800 C 1100 930, 820 930, 520 800 C 280 700, 280 600, 520 470 Z';
  const s = (i: number) => (frame < fKata[i] ? 0 : spring({ frame: frame - fKata[i], fps, config: { damping: 12, mass: 0.7 } }));

  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang ikon={['tetes']} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id="klip-jalur-s04">
            <rect x="0" y="0" width={240 + jalur * 1500} height="1080" />
          </clipPath>
        </defs>
        <path d={loop} fill="none" stroke="#C98E62" strokeWidth="70" strokeLinejoin="round" clipPath="url(#klip-jalur-s04)" />
        <path d={loop} fill="none" stroke="#FFF5E0" strokeWidth="7" strokeDasharray="24 28" clipPath="url(#klip-jalur-s04)" />
      </svg>
      <div style={{ position: 'absolute', left: 960 - 80, top: 430 }}>
        <TanamanTumbuh tahap={interpolate(frame, [fMenjawab, fJual + 20], [0.05, 1], klem)} lebar={160} />
      </div>
      {POS.map((p, i) => {
        const nyala = aktif === i ? 1 : aktif > i ? 0.55 : 0.25;
        const t = s(i);
        return (
          <div
            key={p.nama}
            style={{
              position: 'absolute',
              left: p.x - 150,
              top: p.y - 300,
              width: 300,
              height: 300,
              opacity: 0.35 + nyala * 0.65,
              transform: `scale(${0.85 + (aktif === i ? 0.15 : 0) * t})`,
            }}
          >
            {i === 0 && (
              <div style={{ position: 'absolute', left: 10, top: 80 }}>
                <BukuTunas lebar={280} tumbuh={Math.min(1, t)} />
              </div>
            )}
            {i === 1 && (
              <>
                <div style={{ position: 'absolute', left: 80, top: 40 }}>
                  <Kalkulator lebar={150} />
                </div>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ position: 'absolute', left: 110 + (k - 1) * 80 * t, top: 50 - t * (70 + k * 18), transform: `scale(${t})` }}>
                    <IkonTani nama="koin" ukuran={70} />
                  </div>
                ))}
              </>
            )}
            {i === 2 && (
              <div style={{ position: 'absolute', left: 20, top: 90, transform: `rotate(${aktif === 2 ? 14 : 0}deg)` }}>
                <Gembor lebar={260} siram={aktif === 2 ? 1 : 0} frame={frame} />
              </div>
            )}
            {i === 3 && (
              <>
                <div style={{ position: 'absolute', left: 20 + t * 40, top: 120 }}>
                  <IkonTani nama="keranjang" ukuran={130} />
                </div>
                <div style={{ position: 'absolute', left: 180, top: 50 }}>
                  <Sosok gaya="pembeli" baju="#F27F3D" tinggi={210} lambai={aktif === 3 ? Math.sin(frame / 3) * 10 : 0} />
                </div>
              </>
            )}
            <div
              style={{
                position: 'absolute',
                left: -60,
                top: 260,
                width: 420,
                textAlign: 'center',
                fontWeight: 800,
                fontSize: 60,
                color: aktif === i ? TENANG.oranye : TENANG.teks,
                textShadow: '0 0 10px #F4F7EF, 0 0 18px #F4F7EF, 0 0 4px #F4F7EF',
              }}
            >
              {p.nama}
            </div>
          </div>
        );
      })}
      {benihJatuh > 0 && benihJatuh < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 440 + (400 - 440) * benihJatuh,
            top: 700 + (380 - 700) * benihJatuh - Math.sin(benihJatuh * Math.PI) * 140,
            transform: `rotate(${benihJatuh * 360}deg)`,
          }}
        >
          <IkonTani nama="benih" ukuran={80} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <JudulKata kata={kataJudul('S04', 'Bertani itu bisa untung, asal direncanakan.', ['untung'], fTagline)} ukuran={60} rata="center" />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center' }}>
        <Muncul frame={frameKata('S04', 'tema')} ayun={false}>
          <div style={{ padding: '8px 22px', borderRadius: 999, background: '#EEF8DF', color: TENANG.limauTua, fontSize: 24, fontWeight: 700 }}>
            Sub-Tema 2 · SDG 8
          </div>
        </Muncul>
      </div>
    </div>
  );
};


// ---------------------------------------------------------------- S19

export const PenutupBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const fTani = frameKata('S19', 'Tani Muda');
  const fBertani = frameKata('S19', 'Bertani');
  const fCoba = frameKata('S19', 'Coba');
  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang gelap />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 14 }, (_, i) => {
          const x = 120 + i * 130;
          const y = 900 - Math.sin(i * 0.6) * 12;
          const t = interpolate(frame, [fCoba + i * 3, fCoba + i * 3 + 22], [0, 1], klem);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${t})`} opacity={t}>
              <path d="M0 0 L0 -40" stroke="#76B52A" strokeWidth="6" strokeLinecap="round" />
              <path d="M0 -22 C-20 -22 -28 -36 -24 -50 C-8 -48 0 -36 0 -22 Z" fill="#86C232" />
              <path d="M0 -30 C20 -30 28 -44 24 -58 C8 -56 0 -44 0 -30 Z" fill="#A9D85A" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <LogoRakit f0={fTani - 6} ukuran={170} idPrefix="logo-s19" />
        <Muncul frame={fTani + 6} ayun={false}>
          <div style={{ fontSize: 56, fontWeight: 800, color: TENANG.teksGelap }}>Tani Muda</div>
        </Muncul>
        <JudulKata kata={kataJudul('S19', 'Bertani itu bisa untung, asal direncanakan.', ['untung'], fBertani)} ukuran={60} warna={TENANG.teksGelap} rata="center" />
        <Muncul frame={fCoba} ayun={false} style={{ marginTop: 26 }}>
          <div style={{ padding: '14px 34px', borderRadius: 999, background: '#86C232', color: '#1F2A12', fontSize: 38, fontWeight: 800 }}>www.tani-muda.my.id</div>
        </Muncul>
        <Muncul frame={fCoba + 12} ayun={false}>
          <div style={{ fontSize: 28, fontWeight: 600, color: TENANG.pendukungGelap }}>github.com/MuchhammadRevaldy/Tani-Muda</div>
        </Muncul>
        <Muncul frame={fCoba + 20} ayun={false}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#A9D85A' }}>Tim {NAMA_TIM}</div>
        </Muncul>
      </div>
      <SubtitelNarasi adegan="S19" gelap bawah={30} />
    </div>
  );
};

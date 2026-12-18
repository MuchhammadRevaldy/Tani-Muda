import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { frameKata } from '../data/kata';
import { NAMA_TIM } from '../storyboard';
import { HURUF_OUTFIT } from '../tema';
import { BukuTunas, Gembor, Kalkulator } from '../teaser/ilustrasi/Benda3';
import { TandaTanya, TanamanTumbuh, TumpukKoin } from '../teaser/ilustrasi/Benda';
import { Truk } from '../teaser/ilustrasi/Benda2';
import { BukuTanya, Kalender, KalkulatorTanya, KeranjangSayur, Timbangan, TombolPutar } from '../teaser/ilustrasi/Benda4';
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

export const SolusiBergambar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenjawab = frameKata('S04', 'menjawab');
  const fJual = frameKata('S04', 'jual');
  const fTagline = frameKata('S04', 'bertani');
  const tumbuh = interpolate(frame, [fMenjawab, fJual + 20], [0.1, 1], klem);
  const cx = 960;
  const cy = 470;
  const r = 290;
  const stasiun = [
    { kata: 'belajar', label: 'Belajar', sudut: 180, isi: (t: number) => <BukuTunas lebar={170} tumbuh={t} />, tambahan: <TombolPutar ukuran={64} /> },
    { kata: 'hitung', label: 'Hitung', sudut: 270, isi: () => <Kalkulator lebar={110} /> },
    { kata: 'rawat', label: 'Rawat', sudut: 0, isi: () => <Gembor lebar={170} siram={1} frame={frame} /> },
    { kata: 'jual', label: 'Jual', sudut: 90, isi: () => <KeranjangSayur ukuran={150} />, tambahan: <TumpukKoin n={3} lebar={60} /> },
  ];
  const pLingkar = interpolate(frame, [fMenjawab, frameKata('S04', 'belajar')], [0, 1], klem);
  const keliling = 2 * Math.PI * r;
  return (
    <div style={{ width: 1920, height: 1080, position: 'relative', overflow: 'hidden', fontFamily: HURUF_OUTFIT }}>
      <LatarTenang ikon={['tetes']} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.85} fill="none" stroke="#CFE6A6" strokeWidth={10} strokeDasharray={`${keliling * 0.82}`} strokeDashoffset={keliling * 0.82 * (1 - pLingkar)} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: cx - 90, top: cy - 150 }}>
        <TanamanTumbuh tahap={tumbuh} lebar={180} />
      </div>
      {stasiun.map((s) => {
        const f = frameKata('S04', s.kata);
        const nyala = frame >= f;
        const t = frame < f ? 0 : spring({ frame: frame - f, fps, config: { damping: 14 } });
        const rad = (s.sudut * Math.PI) / 180;
        const x = cx + Math.cos(rad) * r;
        const y = cy + Math.sin(rad) * r * 0.85;
        return (
          <div
            key={s.kata}
            style={{
              position: 'absolute',
              left: x - 110,
              top: y - 110,
              width: 220,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: 0.6 + 0.4 * t,
              transform: `scale(${0.85 + 0.15 * t})`,
            }}
          >
            <div
              style={{
                width: 200,
                height: 170,
                borderRadius: 32,
                background: '#FFFFFF',
                border: `4px solid ${nyala ? '#86C232' : '#DDE3D2'}`,
                boxShadow: nyala ? '0 16px 34px rgba(78,122,18,0.22)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {s.isi(t)}
              {s.tambahan ? <div style={{ position: 'absolute', right: -14, bottom: -14, opacity: t }}>{s.tambahan}</div> : null}
            </div>
            <div style={{ fontSize: 34, fontWeight: 800, color: TENANG.teks, marginTop: 10 }}>{s.label}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 870, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <JudulKata kata={kataJudul('S04', 'Bertani itu bisa untung, asal direncanakan.', ['untung'], fTagline)} ukuran={62} rata="center" />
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

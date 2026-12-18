import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { HURUF_OUTFIT, WARNA } from '../tema';

/**
 * Animasi notifikasi PWA bergaya Android (S15 babak c) murni komponen React:
 * 1) Layar utama gradasi gelap (#111720 -> #1A2230) dengan pola daun SVG samar, bilah status 17.58,
 *    tanggal "Jum, 18 Des", jam besar "17.58", kotak aplikasi abu-abu netral (tanpa merek lain),
 *    dan ikon Tani Muda (logo-ikon.svg).
 * 2) Notifikasi heads-up (#2A303B, sudut 28px) turun dari atas dengan spring + sedikit overshoot, tahan 1,2 dtk.
 * 3) Panel notifikasi gelap + backdrop blur ditarik dari atas ke bawah (0 -> 100% dalam ~0,6 dtk);
 *    kartu heads-up menempel ke posisinya di dalam panel, di bawahnya satu kartu netral samar tanpa teks bermakna.
 */
export const AnimasiNotifikasiPwa: React.FC<{
  lebarLayar: number;
  tinggiLayar: number;
}> = ({ lebarLayar, tinggiLayar }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Jadwal internal babak c (mulai frame 0 babak c):
  // 0.35s: heads-up turun dengan spring (sedikit overshoot: damping 13, mass 0.85)
  // 2.05s: panel notifikasi ditarik ke bawah dalam ~0.6s
  const fHeadsUp = Math.round(0.35 * fps);
  const fTarikPanel = Math.round(2.05 * fps);

  const pHeadsUp =
    frame < fHeadsUp
      ? 0
      : spring({
          frame: frame - fHeadsUp,
          fps,
          config: { damping: 13, mass: 0.85, stiffness: 140 },
        });

  const pPanel =
    frame < fTarikPanel
      ? 0
      : spring({
          frame: frame - fTarikPanel,
          fps,
          config: { damping: 24, mass: 0.75, stiffness: 150 },
        });

  // Posisi Y kartu notifikasi Tani Muda:
  // Saat heads-up: top = 54px; saat panel terbuka penuh: top = 216px (di bawah jam & tanggal panel)
  const yHeadsUpMasuk = interpolate(pHeadsUp, [0, 1], [-160, 54]);
  const yKartuNotif = interpolate(pPanel, [0, 1], [yHeadsUpMasuk, 216], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const tinggiPanel = Math.min(1, Math.max(0, pPanel)) * tinggiLayar;

  return (
    <div
      style={{
        width: lebarLayar,
        height: tinggiLayar,
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(165deg, ${WARNA.latarGelap} 0%, ${WARNA.kartuGelap} 100%)`,
        fontFamily: HURUF_OUTFIT,
        color: WARNA.putih,
      }}
    >
      {/* Pola daun SVG samar di latar wallpaper */}
      <svg
        width={lebarLayar}
        height={tinggiLayar}
        viewBox="0 0 390 845"
        fill="none"
        style={{ position: 'absolute', inset: 0, opacity: 0.09, pointerEvents: 'none' }}
      >
        <path
          d="M60 210c70 0 115-45 115-115-70 0-115 45-115 115Z"
          stroke={WARNA.limau}
          strokeWidth="2.5"
        />
        <path d="M52 218l64-64" stroke={WARNA.limau} strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M250 670c82 0 132-50 132-132-82 0-132 50-132 132Z"
          stroke={WARNA.limau}
          strokeWidth="2.5"
        />
        <path d="M242 678l74-74" stroke={WARNA.limau} strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Bilah status Android atas */}
      <div
        style={{
          position: 'relative',
          zIndex: 25,
          height: 40,
          padding: '10px 22px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.9)',
        }}
      >
        <span>17.58</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {/* Sinyal */}
          <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
            <path
              d="M2 10v-2M5.5 10V6M9 10V4M12.5 10V2"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          {/* Wifi */}
          <svg width="15" height="12" viewBox="0 0 16 12" fill="none">
            <path
              d="M2 4.5a9.5 9.5 0 0 1 12 0M4.6 7.3a5.8 5.8 0 0 1 6.8 0M8 10h.01"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          {/* Baterai */}
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
            <rect x="1" y="2" width="15" height="8" rx="2" stroke="white" strokeWidth="1.6" />
            <rect x="3" y="4" width="10" height="4" rx="1" fill={WARNA.limau} />
            <path d="M18 4.5v3" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Jam dan tanggal besar di layar utama */}
      <div
        style={{
          padding: '42px 28px 0',
          opacity: interpolate(pPanel, [0, 0.7], [1, 0.15], { extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 500, color: 'rgba(255,255,255,0.75)' }}>
          Jum, 18 Des
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginTop: 4,
          }}
        >
          17.58
        </div>
      </div>

      {/* Kisi ikon aplikasi layar utama (kotak abu-abu netral + ikon Tani Muda resmi) */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: 72,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          rowGap: 24,
          columnGap: 16,
          justifyItems: 'center',
          opacity: interpolate(pPanel, [0, 0.8], [1, 0.2], { extrapolateRight: 'clamp' }),
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
          const adalahTaniMuda = idx === 1;
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 7,
              }}
            >
              {adalahTaniMuda ? (
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: WARNA.limau,
                    boxShadow: '0 8px 20px rgba(134, 194, 50, 0.35)',
                  }}
                >
                  <Img
                    src={staticFile('logo/logo-ikon.svg')}
                    style={{ width: '100%', height: '100%' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                />
              )}
              <span
                style={{
                  fontSize: 11,
                  fontWeight: adalahTaniMuda ? 600 : 400,
                  color: adalahTaniMuda ? 'rgba(255,255,255,0.92)' : 'transparent',
                  height: 14,
                }}
              >
                {adalahTaniMuda ? 'Tani Muda' : ''}
              </span>
            </div>
          );
        })}
      </div>

      {/* Lapisan panel notifikasi yang ditarik dari atas ke bawah */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: lebarLayar,
          height: tinggiPanel,
          background: 'rgba(13, 18, 25, 0.82)',
          backdropFilter: 'blur(16px)',
          overflow: 'hidden',
          zIndex: 15,
          borderBottom: pPanel > 0.05 && pPanel < 0.98 ? '1px solid rgba(255,255,255,0.12)' : 'none',
        }}
      >
        {/* Kepala panel: jam 17.58 besar dan tanggal */}
        <div
          style={{
            padding: '54px 24px 16px',
            opacity: interpolate(pPanel, [0.25, 0.85], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.05 }}>17.58</div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.72)', marginTop: 4 }}>
            Jum, 18 Des
          </div>

          {/* Kepingan quick-settings netral tanpa teks merek */}
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <div
              style={{
                flex: 1,
                height: 36,
                borderRadius: 18,
                background: 'rgba(134, 194, 50, 0.25)',
                border: `1px solid rgba(134, 194, 50, 0.45)`,
              }}
            />
            <div
              style={{
                flex: 1,
                height: 36,
                borderRadius: 18,
                background: 'rgba(255, 255, 255, 0.08)',
              }}
            />
            <div
              style={{
                flex: 1,
                height: 36,
                borderRadius: 18,
                background: 'rgba(255, 255, 255, 0.08)',
              }}
            />
          </div>
        </div>

        {/* Satu kartu netral samar di bawah kartu Tani Muda supaya tampak seperti daftar */}
        <div
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            top: 344,
            borderRadius: 28,
            background: 'rgba(42, 48, 59, 0.52)',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            opacity: interpolate(pPanel, [0.55, 1], [0, 0.55], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.1)',
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                width: '52%',
                height: 10,
                borderRadius: 9999,
                background: 'rgba(255, 255, 255, 0.16)',
              }}
            />
            <div
              style={{
                width: '78%',
                height: 9,
                borderRadius: 9999,
                background: 'rgba(255, 255, 255, 0.1)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Kartu heads-up Tani Muda yang ikut menempel ke posisinya di dalam panel */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          top: yKartuNotif,
          zIndex: 20,
          background: WARNA.kartuNotif,
          borderRadius: 28,
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 13,
          boxShadow: '0 16px 34px rgba(0, 0, 0, 0.42)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 13,
            overflow: 'hidden',
            flexShrink: 0,
            background: WARNA.limau,
            marginTop: 2,
          }}
        >
          <Img src={staticFile('logo/logo-ikon.svg')} style={{ width: '100%', height: '100%' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              fontSize: 11.5,
              color: 'rgba(255, 255, 255, 0.68)',
              marginBottom: 3,
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Tani Muda · www.tani-muda.my.id
            </span>
            <span style={{ flexShrink: 0, color: WARNA.limau, fontWeight: 600 }}>sekarang</span>
          </div>
          <div
            style={{
              fontSize: 14.5,
              fontWeight: 700,
              color: WARNA.putih,
              lineHeight: 1.25,
              marginBottom: 3,
            }}
          >
            Masih ada tugas kebun hari ini
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 400,
              color: 'rgba(255, 255, 255, 0.82)',
              lineHeight: 1.32,
            }}
          >
            Siangi rumput, Panen, dan 6 lainnya.
          </div>
        </div>
      </div>

      {/* Bilah gestur bawah */}
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 118,
          height: 4,
          borderRadius: 9999,
          background: 'rgba(255, 255, 255, 0.35)',
          zIndex: 25,
        }}
      />
    </div>
  );
};

/**
 * Ilustrasi besar yang tertanam di papan desain: Masuk HP (papan 02 mobile), Masuk desktop (papan 02
 * desktop), dan Beranda kosong (papan 05). Disalin dari desain; warna memakai kelas token.
 */

const TUNAS = (
  <>
    <path d="M0 0V-10" fill="none" />
    <path d="M0-6C-3-11-9-12-12-10-10-6-4-4 0-6Z" />
    <path d="M0-9C3-14 9-15 12-13 10-9 4-7 0-9Z" />
  </>
);

/** Matahari terbit, garis tanah, dan lima tunas (358×132). */
export function IlustrasiMasukHp({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 358 132"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={['block h-auto w-full', className].filter(Boolean).join(' ')}
    >
      <circle
        cx="262"
        cy="70"
        r="28"
        strokeWidth="2"
        className="fill-matahari-lembut stroke-matahari"
      />
      <path
        d="M262 30V20M234 42l-7-7M290 42l7-7M222 70h-10M302 70h10"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-matahari"
      />
      <rect x="0" y="71" width="358" height="61" className="fill-embun-pagi" />
      <path d="M8 70h342" strokeWidth="2" strokeLinecap="round" className="stroke-tanah" />
      <path
        d="M24 100c50-9 260-9 310 0"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-tanah"
      />
      <g
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-daun-lembut stroke-daun-tua"
      >
        {[
          [70, 95],
          [130, 93],
          [190, 93],
          [250, 93],
          [306, 95],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {TUNAS}
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Bungkus benih, tunas muda, bedengan, dan matahari untuk Beranda tanpa siklus (220×140). */
export function IlustrasiKebunKosong({ className }: { className?: string }) {
  return (
    <svg
      width="220"
      height="140"
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={['block', className].filter(Boolean).join(' ')}
    >
      {/* Latar kubah lembut agar ilustrasi menyatu */}
      <path d="M32 118A78 82 0 0 1 188 118Z" className="fill-daun-lembut/70" />

      {/* Awan kecil di kiri atas */}
      <path
        d="M50 51H77C81.5 51 84 48 84 44.5C84 41 81 38.5 77.5 38.5C76.5 33.5 72 30 66.5 30C61 30 56.8 33.8 56 38.8C54.8 38.2 53.5 38 52 38C47.5 38 44 41 44 45C44 48.5 46.5 51 50 51Z"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className="fill-putih stroke-daun-tua/20"
      />

      {/* Matahari penuh 8 sinar di kanan atas */}
      <circle cx="168" cy="34" r="20" className="fill-matahari-lembut/70" />
      <circle
        cx="168"
        cy="34"
        r="11"
        strokeWidth="2"
        className="fill-matahari-lembut stroke-matahari"
      />
      <path
        d="M168 18V14M168 50V54M152 34H148M184 34H188M179.3 22.7L182.1 19.9M156.7 22.7L153.9 19.9M179.3 45.3L182.1 48.1M156.7 45.3L153.9 48.1"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-matahari"
      />

      {/* Bungkus benih bersandar di sisi kiri bedengan */}
      <g transform="translate(64 96) rotate(-10)">
        <rect x="-17" y="-22" width="34" height="44" rx="5" className="fill-putih" />
        <rect x="-16" y="-21" width="32" height="8" rx="3" className="fill-daun-lembut" />
        <rect
          x="-17"
          y="-22"
          width="34"
          height="44"
          rx="5"
          strokeWidth="2"
          className="stroke-daun-tua"
        />
        <path d="M-17 -13H17" strokeWidth="1.75" className="stroke-daun-tua" />
        <circle cx="0" cy="4" r="9" className="fill-daun-lembut" />
        <g strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="stroke-daun-tua">
          <path d="M0 10V1" />
          <path d="M0 5C-3 2 -7 2 -8 4C-6 7 -3 7 0 5Z" className="fill-limau" />
          <path d="M0 3C3 0 7 0 8 2C6 5 3 5 0 3Z" className="fill-limau-terang" />
        </g>
      </g>

      {/* Tunas utama tumbuh di tengah bedengan */}
      <path
        d="M114 106C114 89 112 72 114 58"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-daun-tua"
      />
      <path
        d="M113 76C106 58 88 53 79 60C85 75 101 80 113 76Z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-limau stroke-daun-tua"
      />
      <path
        d="M111 74C102 68 94 65 86 63"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="stroke-daun-tua/50"
      />
      <path
        d="M114 68C122 48 142 44 152 52C145 69 127 74 114 68Z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-limau-terang stroke-daun-tua"
      />
      <path
        d="M116 66C126 60 135 56 144 55"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="stroke-daun-tua/50"
      />
      <path
        d="M114 60C112 52 115 46 119 44C120 50 118 56 114 60Z"
        strokeWidth="1.75"
        strokeLinejoin="round"
        className="fill-daun-lembut stroke-daun-tua"
      />

      {/* Tunas kecil pendamping di kanan */}
      <g strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="stroke-daun-tua">
        <path d="M158 110V96" />
        <path d="M158 101C154 95 148 94 145 96C148 101 153 103 158 101Z" className="fill-daun-lembut" />
        <path d="M158 98C162 92 168 91 171 93C168 98 163 100 158 98Z" className="fill-limau" />
      </g>

      {/* Bedengan tanah di depan agar benih dan tunas tertanam rapi */}
      <path
        d="M34 118C62 101 158 101 186 118Z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-tanah-lembut stroke-tanah"
      />
      <path
        d="M62 112C90 107 130 107 158 112"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="10 8"
        className="stroke-tanah/45"
      />
      <path d="M20 118H200" strokeWidth="2" strokeLinecap="round" className="stroke-tanah" />
    </svg>
  );
}

/** Pin lokasi di atas pot dan busur radius putus-putus (papan 30, 220×140). */
export function IlustrasiPesananKosong({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={['block h-auto w-full', className].filter(Boolean).join(' ')}
    >
      <path
        d="M110 14c-13 0-22 10-22 22 0 16 22 36 22 36s22-20 22-36c0-12-9-22-22-22Z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-putih stroke-daun-tua"
      />
      <circle cx="110" cy="36" r="7" strokeWidth="2" className="fill-daun-lembut stroke-daun-tua" />
      <path
        d="M60 84h100l-8 40H68Z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-tanah-lembut stroke-tanah"
      />
      <path
        d="M66 98h88M70 112h80M20 124h180"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-tanah"
      />
      <path
        d="M36 70a74 74 0 0 1 148 0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="2 8"
        className="stroke-garis-kuat"
      />
    </svg>
  );
}

import React from 'react';

export type JenisIkon =
  | 'buku'
  | 'kalkulator'
  | 'jam'
  | 'pasar'
  | 'daun'
  | 'tetes'
  | 'keranjang'
  | 'kode'
  | 'server'
  | 'pwa'
  | 'ai'
  | 'awan'
  | 'perisai'
  | 'kunci'
  | 'centang';

interface Props {
  nama: JenisIkon;
  ukuran?: number;
  warna?: string;
}

export const IkonGaris: React.FC<Props> = ({ nama, ukuran = 32, warna = 'currentColor' }) => {
  const umum = {
    width: ukuran,
    height: ukuran,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: warna,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (nama) {
    case 'buku':
      return (
        <svg {...umum}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" />
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
          <path d="M8 7h7M8 11h5" />
        </svg>
      );
    case 'kalkulator':
      return (
        <svg {...umum}>
          <rect x="5" y="3" width="14" height="18" rx="3" />
          <path d="M8 7h8" />
          <path d="M8 12h2M14 12h2M8 16h2M14 16h2" />
        </svg>
      );
    case 'jam':
      return (
        <svg {...umum}>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.8 2" />
          <path d="M9 2h6" />
        </svg>
      );
    case 'pasar':
      return (
        <svg {...umum}>
          <path d="M3 9l2-5h14l2 5" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v8h14v-8" />
          <path d="M10 20v-5h4v5" />
        </svg>
      );
    case 'daun':
      return (
        <svg {...umum}>
          <path d="M6 18c8 0 13-5 13-13-8 0-13 5-13 13Z" />
          <path d="M5 19l7-7" />
        </svg>
      );
    case 'tetes':
      return (
        <svg {...umum}>
          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />
        </svg>
      );
    case 'keranjang':
      return (
        <svg {...umum}>
          <path d="M4 10h16l-1.6 9H5.6L4 10Z" />
          <path d="M8 10l3-5M16 10l-3-5" />
        </svg>
      );
    case 'kode':
      return (
        <svg {...umum}>
          <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
        </svg>
      );
    case 'server':
      return (
        <svg {...umum}>
          <rect x="4" y="4" width="16" height="6" rx="2" />
          <rect x="4" y="14" width="16" height="6" rx="2" />
          <path d="M8 7h.01M8 17h.01" />
        </svg>
      );
    case 'pwa':
      return (
        <svg {...umum}>
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M11 18.5h2M10 7.5l2 2 3-3" />
        </svg>
      );
    case 'ai':
      return (
        <svg {...umum}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case 'awan':
      return (
        <svg {...umum}>
          <path d="M6.5 18h10.5a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 8.5 4.5 4.5 0 0 0 6.5 18Z" />
        </svg>
      );
    case 'perisai':
      return (
        <svg {...umum}>
          <path d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3Z" />
          <path d="M9.5 12l2 2 3.5-3.5" />
        </svg>
      );
    case 'kunci':
      return (
        <svg {...umum}>
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case 'centang':
      return (
        <svg {...umum}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
  }
};

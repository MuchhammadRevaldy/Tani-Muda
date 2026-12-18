import type { ReactNode } from 'react';
import { cx } from './gabung-kelas';
import {
  HeaderPembeli,
  NavigasiBawah,
  NavigasiBawahPembeli,
  Sidebar,
  type Akun,
  type Lencana,
  type MenuPetani,
} from './navigasi';
import { BannerAkunNonaktif } from './banner-akun-nonaktif';
import { ChatbotMengambang } from './chatbot-mengambang';

/**
 * Kerangka halaman petani (D-07):
 * - HP (< lg): satu kolom, padding 16px, navigasi bawah mengambang (D-59).
 * - Desktop (≥ lg, 1024px): sidebar kiri 256px + konten maksimal 1200px.
 */
export function KerangkaPetani({
  akun,
  lencana,
  lencanaChat,
  children,
  tanpaNav,
  onKeluar,
  menuAktif,
  kunciHalaman,
  className,
}: {
  akun: Akun;
  /** Berganti tiap pergantian rute: konten utama masuk dengan animasi pendek (D-61). */
  kunciHalaman?: string;
  menuAktif?: MenuPetani;
  lencana?: Lencana;
  lencanaChat?: number;
  children: ReactNode;
  /** Halaman alur (Hitung) tidak memakai navigasi bawah di HP, sama dengan desain. */
  tanpaNav?: boolean;
  onKeluar?: () => void;
  className?: string;
}) {
  return (
    <div className="flex min-h-layar bg-embun-pagi text-teks">
      <Sidebar
        akun={akun}
        lencana={lencana}
        lencanaChat={lencanaChat}
        onKeluar={onKeluar}
        menuAktif={menuAktif}
        className="sticky top-0 hidden h-screen lg:flex"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className={cx('flex-1 px-4 pb-6 pt-2 lg:px-10 lg:pb-12 lg:pt-6', className)}>
          <div
            key={kunciHalaman}
            className="mx-auto flex max-w-konten animate-masuk-halaman flex-col gap-6"
          >
            <BannerAkunNonaktif />
            {children}
          </div>
        </main>
        {tanpaNav ? null : (
          <div
            data-nav-bawah
            className="sticky bottom-0 z-10 px-2 pb-[calc(theme(spacing.4)+env(safe-area-inset-bottom,0px))] lg:hidden"
          >
            <NavigasiBawah lencana={lencana} lencanaChat={lencanaChat} />
          </div>
        )}
        <ChatbotMengambang />
      </div>
    </div>
  );
}

/** Kerangka halaman pembeli: header atas + konten maksimal 1152px. Di HP menjadi satu kolom. */
export function KerangkaPembeli({
  namaUsaha,
  foto,
  lencanaChat,
  onKeluar,
  kunciHalaman,
  children,
}: {
  namaUsaha: string;
  foto?: string | null;
  lencanaChat?: number;
  onKeluar?: () => void;
  kunciHalaman?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-layar flex-col bg-embun-pagi text-teks">
      <HeaderPembeli
        namaUsaha={namaUsaha}
        foto={foto}
        lencanaChat={lencanaChat}
        onKeluar={onKeluar}
      />
      <main
        key={kunciHalaman}
        className="mx-auto flex w-full max-w-pembeli flex-1 animate-masuk-halaman flex-col gap-6 px-4 pb-6 pt-6 lg:px-6 lg:pb-12"
      >
        {children}
      </main>
      <div
        data-nav-bawah
        data-nav-bawah-pembeli
        className="sticky bottom-0 z-10 px-2 pb-[calc(theme(spacing.4)+env(safe-area-inset-bottom,0px))] lg:hidden"
      >
        <NavigasiBawahPembeli lencanaChat={lencanaChat} />
      </div>
      <ChatbotMengambang />
    </div>
  );
}

/**
 * Kerangka panel mentor/admin: desktop saja, tabel sederhana (D-07). `kepala` berisi logo, menu
 * panel, dan tombol Keluar; di HP kepala dan tabel boleh digeser di dalam wadahnya sendiri.
 */
export function KerangkaPanel({
  judul,
  keterangan,
  kepala,
  children,
}: {
  judul: string;
  keterangan?: ReactNode;
  kepala?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-layar bg-embun-pagi text-teks">
      {kepala}
      <main className="mx-auto flex max-w-konten flex-col gap-6 px-4 pb-12 pt-6 lg:px-10">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-judul-halaman font-semibold">{judul}</h1>
          {keterangan ? <p className="m-0 text-teks-pendukung">{keterangan}</p> : null}
        </div>
        {children}
      </main>
    </div>
  );
}

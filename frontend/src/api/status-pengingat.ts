/**
 * Keadaan pengingat di perangkat ini ([AG-59]): gabungan izin notifikasi peramban, dukungan push,
 * dan langganan push perangkat. Dipakai baris "Notifikasi di HP ini" di Profil dan ajakan di Beranda.
 */
import { useEffect, useRef, useState } from 'react';
import { useSimpanLangganan } from './kueri';
import { useSumberData } from './penyedia-klien';
import { dukunganPush, keLanggananPush, langgananSaatIni } from './pwa';
import { useSesi } from './sesi';
import type { SumberData } from './klien';

export type StatusPengingatHp =
  'nyala' | 'mati' | 'belum' | 'diblokir' | 'diizinkan' | 'pasang-dulu' | 'tidak-didukung';

export const KUNCI_VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '';

/** Push lewat server bisa dipakai: tersambung ke backend, kunci VAPID ada, peramban mendukung. */
export function pushServerTersedia(sumber: SumberData): boolean {
  return sumber === 'http' && KUNCI_VAPID !== '' && dukunganPush() === 'didukung';
}

/**
 * `null` selama langganan perangkat masih dibaca. Tanpa server push (data tiruan atau kunci belum
 * diatur), izin yang sudah diberikan dilaporkan sebagai `diizinkan`.
 */
export function useStatusPengingatHp(): { status: StatusPengingatHp | null; server: boolean } {
  const sumber = useSumberData();
  const server = pushServerTersedia(sumber);
  const dukungan = dukunganPush();
  const izin = typeof Notification === 'undefined' ? null : Notification.permission;
  const [terlanggan, setTerlanggan] = useState<boolean | null>(null);

  useEffect(() => {
    if (!server || izin !== 'granted') return;
    let batal = false;
    void langgananSaatIni()
      .then((s) => {
        if (!batal) setTerlanggan(s !== null);
      })
      .catch(() => {
        if (!batal) setTerlanggan(false);
      });
    return () => {
      batal = true;
    };
  }, [server, izin]);

  let status: StatusPengingatHp | null;
  if (dukungan === 'pasang-dulu') status = 'pasang-dulu';
  else if (izin === null) status = 'tidak-didukung';
  else if (izin === 'denied') status = 'diblokir';
  else if (izin === 'default') status = 'belum';
  else if (!server) status = 'diizinkan';
  else status = terlanggan === null ? null : terlanggan ? 'nyala' : 'mati';
  return { status, server };
}

/**
 * Langganan push ikut akun yang sedang masuk. Satu HP bisa dipakai bergantian (mis. akun demo):
 * langganan peramban tetap ada setelah keluar, jadi tanpa ini pengingat terus terkirim ke akun
 * sebelumnya dan akun baru tidak pernah tercatat di server. Setiap kali akun berganti, langganan
 * yang sudah ada dikirim ulang; server memindahkannya berdasarkan endpoint.
 */
export function useSinkronLanggananPush(): void {
  const sumber = useSumberData();
  const { akun } = useSesi();
  const simpan = useSimpanLangganan();
  const idAkun = akun?.pengguna.id ?? null;
  const server = pushServerTersedia(sumber);
  const terakhir = useRef<string | null>(null);

  useEffect(() => {
    if (!server || idAkun === null) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    let batal = false;
    void langgananSaatIni()
      .then((s) => {
        if (batal || !s) return;
        const kunci = `${idAkun}|${s.endpoint}`;
        if (terakhir.current === kunci) return;
        terakhir.current = kunci;
        simpan.mutate(keLanggananPush(s), {
          onError: () => {
            terakhir.current = null;
          },
        });
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
    // `simpan` berganti tiap render; cukup jalan saat akun atau ketersediaan server berubah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [server, idAkun]);
}

/** Komponen tanpa tampilan untuk dipasang sekali di akar aplikasi. */
export function SinkronLanggananPush(): null {
  useSinkronLanggananPush();
  return null;
}

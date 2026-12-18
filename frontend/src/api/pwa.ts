/**
 * PWA dan web push di peramban ([AG-59]): mendaftarkan service worker (public/sw.js), membuat dan
 * mencabut langganan push perangkat ini, dan mengenali iPhone yang belum memasang Tani Muda ke
 * Layar Utama (push di iOS hanya jalan dari aplikasi yang terpasang, iOS 16.4 ke atas).
 */
import type { LanggananPush } from './tipe';

/** Service worker hanya di build (produksi dan demo), tidak di server pengembangan. */
export function daftarkanServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

export type DukunganPush = 'didukung' | 'pasang-dulu' | 'tidak-didukung';

/** iPhone atau iPad (termasuk iPad yang mengaku Mac) yang membuka lewat Safari biasa. */
export function perluPasangKeLayarUtama(nav: Navigator = navigator): boolean {
  const ios =
    /iPhone|iPad|iPod/.test(nav.userAgent) ||
    (nav.userAgent.includes('Macintosh') && nav.maxTouchPoints > 1);
  const terpasang =
    (typeof globalThis.matchMedia === 'function' &&
      globalThis.matchMedia('(display-mode: standalone)').matches) ||
    (nav as Navigator & { standalone?: boolean }).standalone === true;
  return ios && !terpasang;
}

export function dukunganPush(): DukunganPush {
  if (perluPasangKeLayarUtama()) return 'pasang-dulu';
  const ada =
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    typeof Notification !== 'undefined';
  return ada ? 'didukung' : 'tidak-didukung';
}

/** Kunci publik VAPID (base64url) menjadi byte untuk `applicationServerKey`. */
export function kunciKeByte(base64url: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + pad).replace(/-/g, '+').replace(/_/g, '/');
  const biner = atob(base64);
  const hasil = new Uint8Array(new ArrayBuffer(biner.length));
  for (let i = 0; i < biner.length; i++) hasil[i] = biner.charCodeAt(i);
  return hasil;
}

/** Bentuk kontrak `LanggananPush` dari PushSubscription peramban. */
export function keLanggananPush(s: PushSubscription): LanggananPush {
  const json = s.toJSON();
  return {
    endpoint: s.endpoint,
    keys: { p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '' },
  };
}

async function registrasi(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  // `ready` tidak pernah selesai bila service worker tidak terdaftar (mis. server pengembangan).
  const ada = await navigator.serviceWorker.getRegistration();
  return ada ? navigator.serviceWorker.ready : null;
}

export async function langgananSaatIni(): Promise<PushSubscription | null> {
  const reg = await registrasi();
  return reg ? reg.pushManager.getSubscription() : null;
}

/** Buat (atau pakai ulang) langganan push perangkat ini. */
export async function berlangganan(kunciPublik: string): Promise<LanggananPush> {
  const reg = await registrasi();
  if (!reg) throw new Error('Service worker belum aktif');
  const lama = await reg.pushManager.getSubscription();
  const s =
    lama ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: kunciKeByte(kunciPublik),
    }));
  return keLanggananPush(s);
}

/** Cabut langganan perangkat ini; mengembalikan endpoint lama untuk dihapus di server. */
export async function berhentiBerlangganan(): Promise<string | null> {
  const s = await langgananSaatIni();
  if (!s) return null;
  await s.unsubscribe();
  return s.endpoint;
}

/** Tampilkan notifikasi lewat service worker tanpa server (demo dengan data tiruan). */
export async function tampilkanNotifikasiLokal(
  judul: string,
  isi: string,
  url: string,
): Promise<boolean> {
  const reg = await registrasi();
  if (!reg || typeof Notification === 'undefined' || Notification.permission !== 'granted')
    return false;
  await reg.showNotification(judul, {
    body: isi,
    icon: '/ikon/ikon-192.png',
    badge: '/ikon/lencana-notifikasi.png',
    tag: 'pengingat-contoh',
    data: { url },
  });
  return true;
}

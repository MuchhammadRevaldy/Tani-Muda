/*
 * Service worker Tani Muda ([AG-59]): menerima web push pengingat harian dan menyimpan cangkang
 * aplikasi supaya Tani Muda bisa dibuka dari Layar Utama walau sinyal lemah.
 *
 * Strategi cache:
 * - navigasi halaman: jaringan dulu, cadangan index.html dari cache (rute SPA);
 * - /assets/* (nama berkas ber-hash dari Vite) dan ikon/font/ilustrasi: cache dulu;
 * - /api/* dan /sanctum/*: tidak pernah di-cache (data pribadi dan sesi).
 * Ganti VERSI bila strategi berubah; cache versi lama dihapus saat aktif.
 */
const VERSI = 'tani-muda-v2';
const CANGKANG = ['/', '/index.html', '/manifest.webmanifest', '/ikon/ikon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSI)
      .then((c) => c.addAll(CANGKANG))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((kunci) => Promise.all(kunci.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const statis = (jalur) => /^\/(assets|ikon|fonts|ilustrasi|logo|lencana)\//.test(jalur);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/sanctum/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const salinan = res.clone();
          void caches.open(VERSI).then((c) => c.put('/index.html', salinan));
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || Response.error())),
    );
    return;
  }

  if (statis(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (ada) =>
          ada ||
          fetch(req).then((res) => {
            if (res.ok) {
              const salinan = res.clone();
              void caches.open(VERSI).then((c) => c.put(req, salinan));
            }
            return res;
          }),
      ),
    );
  }
});

// Isi push dari backend: { judul, isi, url, tag } (LayananPengingat / IsiPengingat::pesan).
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { isi: event.data ? event.data.text() : '' };
  }
  const judul = data.judul || 'Tani Muda';
  event.waitUntil(
    self.registration.showNotification(judul, {
      body: data.isi || 'Ada tugas kebun hari ini.',
      icon: '/ikon/ikon-192.png',
      badge: '/ikon/lencana-notifikasi.png',
      tag: data.tag || 'pengingat',
      renotify: true,
      lang: 'id',
      data: { url: data.url || '/beranda' },
    }),
  );
});

// Ketuk notifikasi: pakai jendela Tani Muda yang sudah terbuka bila ada, lalu buka tujuannya.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const tujuan = new URL(
    (event.notification.data && event.notification.data.url) || '/beranda',
    self.location.origin,
  ).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((jendela) => {
      for (const j of jendela) {
        if (new URL(j.url).origin === self.location.origin && 'focus' in j) {
          return j.focus().then((f) => (f && 'navigate' in f ? f.navigate(tujuan) : f));
        }
      }
      return self.clients.openWindow(tujuan);
    }),
  );
});

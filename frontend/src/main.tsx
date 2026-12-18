import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { PenyediaKlienApi } from './api/penyedia-klien';
import { SinkronLanggananPush } from './api/status-pengingat';
import { siapkanKlien } from './api/sumber';
import { tutupLayarMemuat } from './lib/layar-memuat';
import { daftarkanServiceWorker } from './api/pwa';
// Tangkap beforeinstallprompt sedini mungkin untuk tombol Pasang aplikasi.
import './api/pasang-aplikasi';
import { pantauTemaSistem } from './api/tema';
import { router } from './rute';
import './index.css';

// Label "Mode demo" hanya di build demo (D-48); dibuang dari build produksi.
const LabelModeDemo =
  import.meta.env.MODE === 'demo' ? lazy(() => import('./komponen/label-mode-demo')) : null;

// Sakelar animasi (D-61, [AG-23]): `mati` mematikan semua animasi, setara prefers-reduced-motion.
if (import.meta.env.VITE_ANIMASI === 'mati')
  document.documentElement.classList.add('tanpa-animasi');

// PWA [AG-59]: service worker untuk push pengingat dan cangkang aplikasi (hanya di build).
daftarkanServiceWorker();
// Tema terang/gelap: skrip di index.html sudah memasangnya; ini menjaga tetap sinkron.
pantauTemaSistem();

const akar = document.getElementById('root');
if (!akar) throw new Error('Elemen #root tidak ditemukan');

// Klien API dipilih dari VITE_SUMBER_DATA (D-20): tiruan sampai backend tersambung di Tahap 6.
void siapkanKlien(import.meta.env).then(({ klien, sumber, kontrol }) => {
  createRoot(akar).render(
    <StrictMode>
      <PenyediaKlienApi klien={klien} sumber={sumber} kontrol={kontrol}>
        <RouterProvider router={router} />
        <SinkronLanggananPush />
        {LabelModeDemo ? (
          <Suspense fallback={null}>
            <LabelModeDemo />
          </Suspense>
        ) : null}
      </PenyediaKlienApi>
    </StrictMode>,
  );
  // Layar memuat dari index.html memudar setelah render pertama tergambar [AG-55].
  requestAnimationFrame(() => requestAnimationFrame(tutupLayarMemuat));
});

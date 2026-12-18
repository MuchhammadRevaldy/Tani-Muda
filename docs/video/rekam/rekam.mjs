#!/usr/bin/env node
/* global document, window, performance, requestAnimationFrame, getComputedStyle */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..', '..', '..');
const FOOTAGE_DIR = resolve(__dirname, '..', 'footage');
const TEMP_DIR = resolve(__dirname, '.temp');
const FOTO_SAWI = resolve(ROOT, 'frontend', 'public', 'foto', 'komoditas', 'sawi.webp');
// Foto daun tanaman hidup bergejala dari pemilik produk, khusus klip deteksi.
const FOTO_DAUN = resolve(__dirname, '..', 'gambar', 'daun-uji.jpg');

const URL_LOKAL = process.env.URL_LOKAL ?? 'http://localhost:5190';
const URL_PROD = process.env.URL_PROD ?? 'https://www.tani-muda.my.id';
const SANDI_PROD = process.env.SANDI_DEMO_PROD ?? '';

const UKURAN = {
  hp: { jenis: 'hp', vw: 390, vh: 844, dsf: 3, vwVideo: 1170, vhVideo: 2532, isMobile: true },
  desktop: { jenis: 'desktop', vw: 1440, vh: 900, dsf: 2, vwVideo: 2880, vhVideo: 1800, isMobile: false },
};

mkdirSync(FOOTAGE_DIR, { recursive: true });
mkdirSync(TEMP_DIR, { recursive: true });

function suntikPenandaDanCss(isMobile) {
  return `(() => {
    const IS_HP = ${isMobile ? 'true' : 'false'};
    const pasang = () => {
      if (!document.documentElement) return;
      if (!document.getElementById('rekam-sembunyi-css')) {
        const st = document.createElement('style');
        st.id = 'rekam-sembunyi-css';
        st.textContent = \`
          aside[aria-label="Mode pengembangan"],
          #label-mode-demo,
          a[href="/akun-demo"],
          #tombol-foto-contoh {
            display: none !important;
          }
          @keyframes rekam-riak {
            0% { transform: translate(-50%, -50%) scale(0.7); opacity: 0.75; }
            100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
          }
        \`;
        (document.head || document.documentElement).appendChild(st);
      }
      if (!document.getElementById('rekam-penanda-pointer')) {
        const el = document.createElement('div');
        el.id = 'rekam-penanda-pointer';
        el.style.cssText = [
          'position:fixed',
          'left:-100px',
          'top:-100px',
          'width:28px',
          'height:28px',
          'border-radius:50%',
          'background:#86C232',
          'border:2px solid #ffffff',
          'box-sizing:border-box',
          'pointer-events:none',
          'z-index:2147483647',
          'transform:translate(-50%,-50%)',
          'opacity:' + (IS_HP ? '0' : '0.55'),
          'transition:opacity 0.12s ease',
        ].join(';');
        document.documentElement.appendChild(el);

        let timerLepas = null;
        let ditekan = false;

        const pindah = (e) => {
          el.style.left = e.clientX + 'px';
          el.style.top = e.clientY + 'px';
          if (!IS_HP) el.style.opacity = '0.55';
        };
        const tekan = (e) => {
          ditekan = true;
          if (timerLepas) clearTimeout(timerLepas);
          el.style.left = e.clientX + 'px';
          el.style.top = e.clientY + 'px';
          el.style.opacity = '0.55';
          const riak = document.createElement('div');
          riak.style.cssText = [
            'position:fixed',
            'left:' + e.clientX + 'px',
            'top:' + e.clientY + 'px',
            'width:28px',
            'height:28px',
            'border-radius:50%',
            'background:rgba(134,194,50,0.45)',
            'border:2px solid #ffffff',
            'box-sizing:border-box',
            'pointer-events:none',
            'z-index:2147483646',
            'transform:translate(-50%,-50%)',
            'animation:rekam-riak 0.35s ease-out forwards',
          ].join(';');
          document.documentElement.appendChild(riak);
          setTimeout(() => riak.remove(), 380);
        };
        const lepas = () => {
          ditekan = false;
          if (IS_HP) {
            timerLepas = setTimeout(() => {
              if (!ditekan) el.style.opacity = '0';
            }, 140);
          }
        };

        window.addEventListener('pointermove', pindah, { capture: true, passive: true });
        window.addEventListener('mousemove', pindah, { capture: true, passive: true });
        window.addEventListener('pointerdown', tekan, { capture: true, passive: true });
        window.addEventListener('pointerup', lepas, { capture: true, passive: true });
        window.addEventListener('pointercancel', lepas, { capture: true, passive: true });
      }
    };
    pasang();
    window.addEventListener('DOMContentLoaded', pasang);
  })();`;
}

async function tungguHalamanTenang(page) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page.locator('#layar-memuat').waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
  await page.getByText('Sedang memuat').first().waitFor({ state: 'detached', timeout: 8000 }).catch(() => {});
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    const imgs = [...document.querySelectorAll('img')].filter((i) => i.getClientRects().length > 0);
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((r) => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
              setTimeout(r, 2500);
            }),
      ),
    );
  }).catch(() => {});
}

async function tungguAnimasiSelesai(locator) {
  await locator
    .first()
    .evaluate(async (el) => {
      const anims = document.getAnimations().filter((a) => {
        const t = a.effect?.target;
        if (!t || a.playState === 'finished') return false;
        if (a.effect.getComputedTiming().iterations === Infinity) return false;
        return t === el || (t.contains && t.contains(el));
      });
      if (!anims.length) return;
      await Promise.race([
        Promise.all(anims.map((a) => a.finished.catch(() => {}))),
        new Promise((r) => setTimeout(r, 1200)),
      ]);
    })
    .catch(() => {});
}

async function buatSesi(browser, id, modeUkuran) {
  const cfg = UKURAN[modeUkuran];
  const dirKlip = join(TEMP_DIR, id);
  rmSync(dirKlip, { recursive: true, force: true });
  mkdirSync(dirKlip, { recursive: true });

  const ctx = await browser.newContext({
    viewport: { width: cfg.vwVideo, height: cfg.vhVideo },
    deviceScaleFactor: 1,
    isMobile: cfg.isMobile,
    hasTouch: cfg.isMobile,
    colorScheme: 'light',
    locale: 'id-ID',
    recordVideo: { dir: dirKlip, size: { width: cfg.vwVideo, height: cfg.vhVideo } },
  });
  await ctx.addInitScript({ content: suntikPenandaDanCss(cfg.isMobile) });

  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: cfg.vw,
    height: cfg.vh,
    deviceScaleFactor: cfg.dsf,
    mobile: cfg.isMobile,
    scale: cfg.dsf,
    dontSetVisibleSize: true,
  });

  // Kunci frame ke-0 rekaman mentah tepat saat sesi dimulai agar offset potong -ss akurat.
  await page.setContent('<!doctype html><html><body style="margin:0;background:#F4F7EF"></body></html>');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const tAsalVideo = performance.now();

  const sesi = {
    id,
    cfg,
    ctx,
    page,
    cdp,
    dirKlip,
    tAsalVideo,
    tMulaiKlip: null,
    peristiwa: [],
    potonganTunggu: null,

    sekarang() {
      if (this.tMulaiKlip === null) return 0;
      return Number(((performance.now() - this.tMulaiKlip) / 1000).toFixed(2));
    },

    async mulaiKlip() {
      await tungguHalamanTenang(this.page);
      await this.page.locator('main h1, main h2').first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      await this.page.waitForTimeout(500);
      await this.page.evaluate(() => {
        window.__tMulaiRekam = performance.now();
      });
      this.tMulaiKlip = performance.now();
    },

    async kotak(locator) {
      const target = locator.locator('visible=true').first();
      await target.waitFor({ state: 'visible', timeout: 15000 });
      await tungguAnimasiSelesai(target);
      const r = await target.evaluate((el) => {
        const b = el.getBoundingClientRect();
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      });
      const x = Math.max(0, Math.min(cfg.vw - 1, Math.round(r.x)));
      const y = Math.max(0, Math.min(cfg.vh - 1, Math.round(r.y)));
      const w = Math.max(1, Math.min(cfg.vw - x, Math.round(r.w)));
      const h = Math.max(1, Math.min(cfg.vh - y, Math.round(r.h)));
      return { x, y, w, h };
    },

    async pastikanTerlihat(locator, labelGulir = null) {
      const target = locator.locator('visible=true').first();
      await target.waitFor({ state: 'visible', timeout: 15000 });
      const batasAtas = 76;
      const batasBawah = cfg.vh - (cfg.isMobile ? 115 : 80);

      for (let putaran = 0; putaran < 45; putaran++) {
        const info = await target.evaluate((el) => {
          const b = el.getBoundingClientRect();
          let cek = el;
          while (cek && cek !== document.body && cek !== document.documentElement) {
            const pos = getComputedStyle(cek).position;
            if (pos === 'fixed' || pos === 'sticky') {
              return { fixed: true, cy: b.top + b.height / 2, top: b.top, bottom: b.bottom };
            }
            cek = cek.parentElement;
          }
          let wadah = el.parentElement;
          while (wadah && wadah !== document.body && wadah !== document.documentElement) {
            const ws = getComputedStyle(wadah);
            if (/(auto|scroll)/.test(ws.overflowY) && wadah.scrollHeight > wadah.clientHeight + 4) {
              const wb = wadah.getBoundingClientRect();
              return {
                fixed: false,
                dalamWadah: true,
                cy: b.top + b.height / 2,
                atasWadah: wb.top + 24,
                bawahWadah: wb.bottom - 24,
                wx: wb.left + wb.width / 2,
                wy: wb.top + wb.height / 2,
              };
            }
            wadah = wadah.parentElement;
          }
          return {
            fixed: false,
            dalamWadah: false,
            cy: b.top + b.height / 2,
            scrollY: window.scrollY,
            maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          };
        });

        if (info.fixed) break;

        if (info.dalamWadah) {
          if (info.cy >= info.atasWadah && info.cy <= info.bawahWadah) break;
          if (putaran === 0 && labelGulir && this.tMulaiKlip !== null) {
            this.peristiwa.push({
              t: this.sekarang(),
              aksi: 'gulir',
              label: labelGulir,
              kotak: { x: 0, y: 0, w: cfg.vw, h: cfg.vh },
            });
          }
          const selisih = info.cy - (info.atasWadah + info.bawahWadah) / 2;
          const delta = Math.sign(selisih) * Math.min(120, Math.max(40, Math.abs(selisih)));
          await this.page.mouse.move(info.wx * cfg.dsf, info.wy * cfg.dsf);
          await this.page.mouse.wheel(0, delta);
          await this.page.waitForTimeout(40);
          continue;
        }

        if (info.cy >= batasAtas && info.cy <= batasBawah) break;
        const arah = info.cy > batasBawah ? 1 : -1;
        if (arah > 0 && info.scrollY >= info.maxScroll - 2) break;
        if (arah < 0 && info.scrollY <= 2) break;

        if (putaran === 0 && labelGulir && this.tMulaiKlip !== null) {
          this.peristiwa.push({
            t: this.sekarang(),
            aksi: 'gulir',
            label: labelGulir,
            kotak: { x: 0, y: 0, w: cfg.vw, h: cfg.vh },
          });
        }
        const targetCy = cfg.vh * 0.45;
        const selisih = info.cy - targetCy;
        const delta = Math.sign(selisih) * Math.min(120, Math.max(50, Math.abs(selisih)));
        await this.page.mouse.move((cfg.vw * 0.5) * cfg.dsf, (cfg.vh * 0.5) * cfg.dsf);
        await this.page.mouse.wheel(0, delta);
        await this.page.waitForTimeout(40);
      }
      await this.page.waitForTimeout(120);
    },

    async gulirBertahap(totalPiksel, label = 'Gulir halaman') {
      if (this.tMulaiKlip !== null && label) {
        this.peristiwa.push({
          t: this.sekarang(),
          aksi: 'gulir',
          label,
          kotak: { x: 0, y: 0, w: cfg.vw, h: cfg.vh },
        });
      }
      await this.page.mouse.move((cfg.vw * 0.5) * cfg.dsf, (cfg.vh * 0.5) * cfg.dsf);
      let sisa = Math.abs(totalPiksel);
      const tanda = Math.sign(totalPiksel) || 1;
      while (sisa > 0) {
        const langkah = Math.min(120, sisa);
        await this.page.mouse.wheel(0, tanda * langkah);
        await this.page.waitForTimeout(40);
        sisa -= langkah;
      }
      await this.page.waitForTimeout(300);
    },

    async klik(locator, label, { jeda = 900, labelGulir = null } = {}) {
      await this.pastikanTerlihat(locator, labelGulir);
      const kotak = await this.kotak(locator);
      const cx = (kotak.x + kotak.w / 2) * cfg.dsf;
      const cy = (kotak.y + kotak.h / 2) * cfg.dsf;
      await this.page.mouse.move(cx, cy, { steps: 25 });
      if (this.tMulaiKlip !== null) {
        this.peristiwa.push({
          t: this.sekarang(),
          aksi: cfg.isMobile ? 'ketuk' : 'klik',
          label,
          kotak,
        });
      }
      await this.page.waitForTimeout(120);
      await this.page.mouse.click(cx, cy, { delay: 55 });
      if (jeda > 0) await this.page.waitForTimeout(jeda);
    },

    async ketik(locator, label, teks, { hapusDulu = false, jeda = 900, jedaHuruf = 90 } = {}) {
      await this.pastikanTerlihat(locator);
      const kotak = await this.kotak(locator);
      const cx = (kotak.x + kotak.w / 2) * cfg.dsf;
      const cy = (kotak.y + kotak.h / 2) * cfg.dsf;
      await this.page.mouse.move(cx, cy, { steps: 25 });
      await this.page.waitForTimeout(60);
      await this.page.mouse.click(cx, cy, { delay: 45 });
      await this.page.waitForTimeout(100);
      if (hapusDulu) {
        // Pilih semua lalu ketik menimpa. Jangan dikosongkan dulu: isian harga mengisi ulang nilai
        // bawaan saat kosong, sehingga ketikan menempel (5.000 + 5000 = 50.005.000).
        await this.page.keyboard.press('Control+A');
        await this.page.waitForTimeout(80);
      }
      const tMulai = this.sekarang();
      await this.page.keyboard.type(teks, { delay: jedaHuruf });
      const tSelesai = this.sekarang();
      if (this.tMulaiKlip !== null) {
        this.peristiwa.push({
          t: tMulai,
          selesai: tSelesai,
          aksi: 'ketik',
          label,
          kotak,
        });
      }
      if (jeda > 0) await this.page.waitForTimeout(jeda);
    },

    async tampil(locator, label, { tahan = 1200, labelGulir = null } = {}) {
      await locator.locator('visible=true').first().waitFor({ state: 'visible', timeout: 20000 });
      await this.pastikanTerlihat(locator, labelGulir);
      const kotak = await this.kotak(locator);
      if (this.tMulaiKlip !== null) {
        this.peristiwa.push({
          t: this.sekarang(),
          aksi: 'tampil',
          label,
          kotak,
        });
      }
      if (tahan > 0) await this.page.waitForTimeout(tahan);
    },

    async selesaiDanSimpan() {
      const tAkhirKlip = performance.now();
      // Tambah bantalan singkat sebelum context ditutup agar 0,5 dtk kosong bawaan Playwright berada di luar rentang klip.
      await this.page.waitForTimeout(250);
      const video = this.page.video();
      await this.ctx.close();

      const webmMentah = join(this.dirKlip, `${this.id}-raw.webm`);
      await video.saveAs(webmMentah);

      const ss = Math.max(0, (this.tMulaiKlip - this.tAsalVideo) / 1000);
      const durasiMentah = Math.max(1, (tAkhirKlip - this.tMulaiKlip) / 1000);
      const mp4Tujuan = join(FOOTAGE_DIR, `${this.id}.mp4`);

      if (this.potonganTunggu) {
        const { mulaiPotong, akhirPotong } = this.potonganTunggu;
        const s0 = (ss + 0).toFixed(3);
        const e0 = (ss + mulaiPotong).toFixed(3);
        const s1 = (ss + akhirPotong).toFixed(3);
        const e1 = (ss + durasiMentah).toFixed(3);
        // Dua potongan dienkode terpisah lalu digabung dengan concat demuxer, supaya tidak butuh filter
        // setpts (ffmpeg bawaan Remotion tidak memilikinya).
        const bagian = [
          [s0, e0],
          [s1, e1],
        ].map(([a, b], i) => {
          const jalur = join(this.dirKlip, `${this.id}-bagian${i}.mp4`);
          execFileSync(
            'ffmpeg',
            ['-y', '-ss', a, '-i', webmMentah, '-t', (Number(b) - Number(a)).toFixed(3), '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', jalur],
            { stdio: 'pipe' },
          );
          return jalur;
        });
        const daftarBagian = join(this.dirKlip, 'bagian.txt');
        writeFileSync(daftarBagian, bagian.map((b) => `file '${b.replace(/\\/g, '/')}'`).join('\n') + '\n');
        execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', daftarBagian, '-c', 'copy', mp4Tujuan], {
          stdio: 'pipe',
        });
      } else {
        execFileSync(
          'ffmpeg',
          ['-y', '-i', webmMentah, '-ss', ss.toFixed(3), '-t', durasiMentah.toFixed(3), '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', mp4Tujuan],
          { stdio: 'pipe' },
        );
      }

      const durasiMp4 = Number(
        execFileSync(
          'ffprobe',
          ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', mp4Tujuan],
          { encoding: 'utf8' },
        ).trim(),
      );
      const durasiBulat = Number(durasiMp4.toFixed(2));

      const jejak = {
        id: this.id,
        jenis: cfg.jenis,
        viewport: { w: cfg.vw, h: cfg.vh },
        video: { w: cfg.vwVideo, h: cfg.vhVideo },
        durasi: durasiBulat,
        peristiwa: this.peristiwa,
      };
      writeFileSync(join(FOOTAGE_DIR, `${this.id}.json`), JSON.stringify(jejak, null, 2) + '\n');
      rmSync(this.dirKlip, { recursive: true, force: true });
      return jejak;
    },
  };

  return sesi;
}

// ---------------------------------------------------------------- pembantu masuk akun (sebelum titik mulai klip)

async function masukDemoLokal(sesi, namaTombol, polaUrlTujuan) {
  const { page, cfg } = sesi;
  await page.goto(`${URL_LOKAL}/akun-demo`, { waitUntil: 'networkidle' });
  await tungguHalamanTenang(page);
  const btn = page.getByRole('button', { name: namaTombol });
  await btn.waitFor({ state: 'visible', timeout: 15000 });
  const r = await btn.evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const b = el.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  });
  await page.mouse.click(r.x * cfg.dsf, r.y * cfg.dsf);
  await page.waitForURL(polaUrlTujuan, { timeout: 15000 });
  await tungguHalamanTenang(page);
}

async function masukProdArif(sesi) {
  if (!SANDI_PROD) {
    throw new Error('Variabel lingkungan SANDI_DEMO_PROD belum diisi untuk klip produksi.');
  }
  const { page, cfg } = sesi;
  await page.goto(`${URL_PROD}/masuk`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await tungguHalamanTenang(page);

  const klikCepat = async (loc) => {
    const elLoc = loc.locator('visible=true').first();
    await elLoc.waitFor({ state: 'visible', timeout: 15000 });
    const r = await elLoc.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const b = el.getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    });
    await page.mouse.click(r.x * cfg.dsf, r.y * cfg.dsf);
  };

  await klikCepat(page.getByLabel(/Username atau email/i));
  await page.keyboard.type('petani-arif');
  await klikCepat(page.getByLabel('Sandi', { exact: true }));
  await page.keyboard.type(SANDI_PROD);
  await klikCepat(page.getByRole('button', { name: 'Masuk' }));
  await page.waitForURL(/\/beranda/, { timeout: 25000 });
  await tungguHalamanTenang(page);
}

async function pilihOpsiDropdown(sesi, tombolDropdown, labelDropdown, polaOpsi, teksCari = null) {
  const { page } = sesi;
  await sesi.klik(tombolDropdown, labelDropdown, { jeda: 600 });
  const kotakCari = page.locator('[role="listbox"] input[placeholder*="Cari"], input[placeholder*="Cari "]').first();
  if (teksCari && (await kotakCari.isVisible().catch(() => false))) {
    await sesi.ketik(kotakCari, `Cari ${teksCari}`, teksCari, { jeda: 450, jedaHuruf: 75 });
  }
  const opsi = page.getByRole('option', { name: polaOpsi }).first();
  await opsi.waitFor({ state: 'visible', timeout: 10000 });
  await sesi.klik(opsi, typeof polaOpsi === 'string' ? polaOpsi : String(polaOpsi).replace(/^\/|\/[a-z]*$/g, ''), {
    jeda: 700,
  });
}

// ---------------------------------------------------------------- definisi 16 klip

const DAFTAR_KLIP = [
  {
    id: 'landing',
    ukuran: 'desktop',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await page.goto(`${URL_LOKAL}/`, { waitUntil: 'networkidle' });
      await sesi.mulaiKlip();

      const kartuHitung = page.locator('div:has(> dl.group\\/daftar)').first();
      await sesi.tampil(kartuHitung, 'Contoh perhitungan sawi hijau', { tahan: 2200 });

      const seksiMasalah = page.locator('section#masalah');
      await sesi.pastikanTerlihat(seksiMasalah, 'Gulir ke Petani muda makin sedikit');
      await page.waitForTimeout(900);
      const angka2193 = page.locator('section#masalah p.font-bold.text-tanah').first();
      await sesi.tampil(angka2193, 'Angka petani muda 21,93%', { tahan: 2600 });

      const seksiCaraKerja = page.locator('section#cara-kerja');
      await sesi.pastikanTerlihat(seksiCaraKerja, 'Gulir ke Pembeli pasti dulu, baru menanam');
      await page.waitForTimeout(600);
      await sesi.tampil(seksiCaraKerja.locator('h2#judul-cara-kerja').first(), 'Pembeli pasti dulu, baru menanam', {
        tahan: 2800,
      });
    },
  },

  {
    id: 'daftar-otp',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await page.goto(`${URL_LOKAL}/daftar`, { waitUntil: 'networkidle' });
      await sesi.mulaiKlip();

      await sesi.ketik(page.getByLabel('Username'), 'Username', 'rina.tani', { jeda: 550 });
      await sesi.ketik(page.getByLabel('Email'), 'Email', 'rina.tani@contoh.id', { jeda: 550 });
      await sesi.ketik(page.getByLabel('Nomor HP'), 'Nomor HP', '081234567890', { jeda: 550 });
      await sesi.ketik(page.getByLabel('Sandi', { exact: true }), 'Sandi', 'RinaTani2027', { jeda: 550 });
      await sesi.ketik(page.getByLabel('Ulangi sandi'), 'Ulangi sandi', 'RinaTani2027', { jeda: 550 });

      const setuju = page.getByRole('checkbox', { name: /kebijakan privasi/i });
      await sesi.klik(setuju, 'Setuju kebijakan privasi', { jeda: 600 });
      await sesi.klik(page.getByRole('button', { name: 'Daftar' }), 'Daftar', { jeda: 1500 });

      const layarOtp = page.locator('fieldset').first();
      await page.getByRole('heading', { name: /Pastikan emailmu/i }).waitFor({ state: 'visible', timeout: 15000 });
      await sesi.tampil(layarOtp, 'Layar kode OTP', { tahan: 900 });

      // Baca kode OTP 6 digit dari DOM (panel Mode pengembangan sudah tersembunyi oleh CSS).
      const teksPanel = await page.locator('aside[aria-label="Mode pengembangan"]').textContent();
      const cocok = teksPanel && teksPanel.match(/(\d{6})/);
      if (!cocok) throw new Error('Kode OTP uji tidak ditemukan di DOM.');
      const kodeOtp = cocok[1];

      const angka1 = page.getByLabel('Angka ke-1');
      await sesi.pastikanTerlihat(angka1);
      const kotakOtp = await sesi.kotak(layarOtp);
      const k1 = await sesi.kotak(angka1);
      await page.mouse.move((k1.x + k1.w / 2) * sesi.cfg.dsf, (k1.y + k1.h / 2) * sesi.cfg.dsf, { steps: 25 });
      await page.mouse.click((k1.x + k1.w / 2) * sesi.cfg.dsf, (k1.y + k1.h / 2) * sesi.cfg.dsf, { delay: 45 });
      const tMulaiOtp = sesi.sekarang();
      await page.keyboard.type(kodeOtp, { delay: 110 });
      const tSelesaiOtp = sesi.sekarang();
      sesi.peristiwa.push({
        t: tMulaiOtp,
        selesai: tSelesaiOtp,
        aksi: 'ketik',
        label: 'Kode OTP 6 angka',
        kotak: kotakOtp,
      });
      await page.waitForTimeout(900);

      await sesi.klik(page.getByRole('button', { name: 'Masuk' }), 'Masuk', { jeda: 1500 });
      await page.getByRole('heading', { name: 'Lengkapi akun' }).waitFor({ state: 'visible', timeout: 15000 });

      await sesi.klik(page.getByRole('radio', { name: /^Petani/i }), 'Pilih peran Petani', { jeda: 700 });
      await sesi.ketik(page.getByLabel('Nama lengkap'), 'Nama lengkap', 'Rina Agustina', { jeda: 700 });

      await pilihOpsiDropdown(
        sesi,
        page.locator('#pilih-desa-petani-kabupaten-tombol'),
        'Kabupaten / Kota',
        /Kabupaten Klaten/i,
        'Klaten',
      );
      await pilihOpsiDropdown(
        sesi,
        page.locator('#pilih-desa-petani-kecamatan-tombol'),
        'Kecamatan',
        /^Delanggu$/i,
      );
      await pilihOpsiDropdown(
        sesi,
        page.locator('#pilih-desa-petani-desa-tombol'),
        'Desa / Kelurahan',
        /^Sabrang$/i,
        'Sabrang',
      );

      await sesi.klik(page.getByRole('button', { name: 'Simpan dan lanjut' }), 'Simpan dan lanjut', { jeda: 1500 });
      await page.waitForURL(/\/beranda/, { timeout: 15000 });
      await sesi.tampil(
        page.getByRole('heading', { name: /Mulai siklus tanam pertamamu/i }),
        'Beranda petani baru',
        { tahan: 1600 },
      );
    },
  },

  {
    id: 'hitung-modal',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      // Di tampilan HP 390px, tombol "Buat siklus baru" berada di halaman Kebun.
      await sesi.klik(page.locator('nav[aria-label="Navigasi utama"] a[href="/kebun"]'), 'Menu Kebun', { jeda: 1200 });
      await sesi.klik(page.getByRole('link', { name: 'Buat siklus baru' }), 'Buat siklus baru', { jeda: 1500 });

      await sesi.klik(page.getByRole('radio', { name: /Sawi hijau/i }), 'Sawi hijau', { jeda: 900 });
      await sesi.klik(page.getByRole('link', { name: 'Lanjut pilih metode' }), 'Lanjut pilih metode', { jeda: 1500 });

      await sesi.klik(page.getByRole('radio', { name: /Bedengan/i }), 'Bedengan', { jeda: 700 });
      await sesi.ketik(page.getByLabel(/Luas lahan/i).first(), 'Luas lahan (m²)', '20', { jeda: 900 });
      await sesi.klik(page.getByRole('link', { name: 'Lanjut hitung modal' }), 'Lanjut hitung modal', { jeda: 1500 });

      const kartuRingkasan = page.locator('section:has(h2:text-is("Ringkasan"))').first();
      await sesi.pastikanTerlihat(kartuRingkasan, 'Gulir ke ringkasan modal');

      const totalModal = kartuRingkasan.locator('div.tabular-nums:has(> span:text-is("Total modal"))').first();
      await sesi.tampil(totalModal, 'Total modal', { tahan: 1300 });

      const titikImpas = kartuRingkasan.locator('div:has(> dt > span:text-is("Titik impas"))').first();
      await sesi.tampil(titikImpas, 'Titik impas', { tahan: 1300 });

      const panenJelek = kartuRingkasan.locator('div:has(> dt > span:text-is("Kalau panen jelek"))').first();
      await sesi.tampil(panenJelek, 'Kalau panen jelek', { tahan: 1400 });

      await sesi.klik(page.getByRole('button', { name: 'Simpan rencana' }), 'Simpan rencana', { jeda: 1500 });
      await sesi.klik(page.getByRole('radio', { name: /Kebun belakang rumah/i }), 'Pilih lahan Kebun belakang rumah', {
        jeda: 800,
      });
      await sesi.klik(page.getByRole('button', { name: 'Hari ini' }), 'Mulai Hari ini', { jeda: 800 });
      await sesi.klik(page.getByRole('button', { name: 'Simpan dan buat jadwal' }), 'Simpan dan buat jadwal', {
        jeda: 1500,
      });

      await page.waitForURL(/\/beranda\?siklus=/, { timeout: 15000 });
      await sesi.klik(page.getByRole('link', { name: 'Lihat jadwal, modal, dan jurnal' }), 'Lihat jadwal perawatan', {
        jeda: 1500,
      });
      await sesi.tampil(page.locator('main h1').first(), 'Jadwal perawatan siklus', { tahan: 1600 });
    },
  },

  {
    id: 'beranda',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      await sesi.tampil(page.locator('#kartu-cuaca'), 'Cuaca dan suhu desa', { tahan: 1800 });
      await sesi.tampil(page.locator('#widget-harga-berita'), 'Harga dari berita', { tahan: 1600 });

      const penggaris = page.locator('[role="img"][aria-label^="Umur tanam"]').first();
      await sesi.tampil(penggaris, 'Penggaris umur tanam', {
        tahan: 2200,
        labelGulir: 'Gulir ke penggaris umur tanam',
      });

      const tugasHariIni = page.locator('section[aria-labelledby="judul-tugas-hari-ini"]').first();
      await sesi.tampil(tugasHariIni, 'Tugas hari ini', {
        tahan: 2200,
        labelGulir: 'Gulir ke tugas hari ini',
      });

      // Kembali ke atas lalu buka Profil untuk memperlihatkan kartu Level dan Poin petani.
      await sesi.gulirBertahap(-720, 'Gulir kembali ke kepala Beranda');
      await sesi.klik(page.locator('a[href="/profil"][aria-label="Buka profil"]'), 'Buka profil (level & poin)', {
        jeda: 1500,
      });
      const kartuLevel = page.locator('section:has(h3:text-is("Peringkat Pengguna"))').first();
      await sesi.tampil(kartuLevel, 'Level dan poin petani', { tahan: 2200 });
    },
  },

  {
    id: 'ukur-ph',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await page.goto(`${URL_LOKAL}/kebun`, { waitUntil: 'networkidle' });
      await sesi.mulaiKlip();

      await sesi.klik(
        page.locator('a[href="/kebun/siklus-arif-hidro/jadwal"]'),
        'Siklus hidroponik Sawi hijau',
        { jeda: 1500 },
      );
      const barisTugas = page.locator('li, div').filter({ hasText: 'Cek pH dan PPM' });
      const tombolIsi = barisTugas.getByRole('link', { name: 'Isi angka' }).first();
      await sesi.klik(tombolIsi, 'Isi angka Cek pH dan PPM', { jeda: 1500 });

      await sesi.ketik(page.getByLabel('pH larutan'), 'pH larutan', '6,2', { jeda: 800 });
      await sesi.ketik(page.getByLabel('PPM (kepekatan nutrisi)'), 'PPM (kepekatan nutrisi)', '600', { jeda: 900 });

      const saran = page.locator('[role="alert"]').filter({ hasText: /PPM terlalu rendah/i }).first();
      await sesi.tampil(saran, 'Saran PPM terlalu rendah', { tahan: 1800 });

      await sesi.klik(page.getByRole('button', { name: 'Simpan hasil' }), 'Simpan hasil', { jeda: 1500 });
      await page.getByText('Hasil ukur tersimpan.').waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(700);
    },
  },

  {
    id: 'deteksi',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page, cfg } = sesi;
      await masukProdArif(sesi);

      // Buka halaman Jurnal salah satu siklus aktif sebelum titik mulai klip.
      await page.goto(`${URL_PROD}/kebun`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await tungguHalamanTenang(page);
      const tautanSiklus = page.locator('main a[href*="/kebun/"][href$="/jadwal"]').locator('visible=true').first();
      await tautanSiklus.waitFor({ state: 'visible', timeout: 20000 });
      const hrefJadwal = await tautanSiklus.getAttribute('href');
      const hrefJurnal = hrefJadwal.replace(/\/jadwal$/, '/jurnal');
      await page.goto(`${URL_PROD}${hrefJurnal}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await tungguHalamanTenang(page);

      // Pastikan persetujuan AI sudah disetujui sebelum klip dimulai agar alur klip bersih.
      const btnDeteksiAwal = page.getByRole('button', { name: /Deteksi Gejala Tanaman/i });
      await sesi.pastikanTerlihat(btnDeteksiAwal);
      const b0 = await sesi.kotak(btnDeteksiAwal);
      await page.mouse.click((b0.x + b0.w / 2) * cfg.dsf, (b0.y + b0.h / 2) * cfg.dsf);
      const dialogAwal = page.getByRole('dialog');
      await dialogAwal.waitFor({ state: 'visible', timeout: 10000 });
      const btnSetujuAi = dialogAwal.getByRole('button', { name: /Saya Setuju/i });
      if (await btnSetujuAi.isVisible().catch(() => false)) {
        const cb = dialogAwal.locator('input[type="checkbox"]');
        await sesi.pastikanTerlihat(cb);
        const kCb = await sesi.kotak(cb);
        await page.mouse.click((kCb.x + kCb.w / 2) * cfg.dsf, (kCb.y + kCb.h / 2) * cfg.dsf);
        await page.waitForTimeout(200);
        await sesi.pastikanTerlihat(btnSetujuAi);
        const kStj = await sesi.kotak(btnSetujuAi);
        await page.mouse.click((kStj.x + kStj.w / 2) * cfg.dsf, (kStj.y + kStj.h / 2) * cfg.dsf);
        await page.waitForTimeout(500);
      }
      const tutup = dialogAwal.getByRole('button', { name: /Batal|Tutup/i });
      if (await tutup.locator('visible=true').first().isVisible().catch(() => false)) {
        await sesi.pastikanTerlihat(tutup);
        const kt = await sesi.kotak(tutup);
        await page.mouse.click((kt.x + kt.w / 2) * cfg.dsf, (kt.y + kt.h / 2) * cfg.dsf);
      } else {
        await page.keyboard.press('Escape');
      }
      await dialogAwal.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(400);

      await sesi.mulaiKlip();

      await sesi.klik(
        page.getByRole('button', { name: /Deteksi Gejala Tanaman/i }).first(),
        'Deteksi Gejala Tanaman (AI)',
        { jeda: 1300 },
      );

      const dialog = page.getByRole('dialog');
      await dialog.waitFor({ state: 'visible', timeout: 10000 });

      // Gerakkan pointer ke tombol galeri (tanpa membuka dialog berkas OS) lalu unggah berkas foto sawi.webp.
      const tombolGaleri = dialog.getByText(/Pilih dari galeri|Unggah foto|Ambil foto/i).first();
      await sesi.pastikanTerlihat(tombolGaleri);
      const kotakGaleri = await sesi.kotak(tombolGaleri);
      await page.mouse.move((kotakGaleri.x + kotakGaleri.w / 2) * cfg.dsf, (kotakGaleri.y + kotakGaleri.h / 2) * cfg.dsf, {
        steps: 25,
      });
      sesi.peristiwa.push({
        t: sesi.sekarang(),
        aksi: 'ketuk',
        label: 'Unggah foto daun bergejala',
        kotak: kotakGaleri,
      });
      // Pemicu riak visual tanpa klik label file input OS.
      await page.evaluate(
        ({ x, y }) => {
          window.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true }));
          setTimeout(() => window.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, bubbles: true })), 60);
        },
        { x: kotakGaleri.x + kotakGaleri.w / 2, y: kotakGaleri.y + kotakGaleri.h / 2 },
      );

      const inputFile = dialog.locator('input[type="file"]:not([capture])').or(dialog.locator('input[type="file"]')).first();
      await inputFile.setInputFiles(FOTO_DAUN);
      await dialog.locator('img[alt="Tanaman"]').waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1000);

      const btnAnalisis = dialog.getByRole('button', { name: /Analisis Gejala/i });
      await sesi.klik(btnAnalisis, 'Analisis Gejala (AI)', { jeda: 300 });

      const tMulaiTunggu = sesi.sekarang();
      const kotakHasil = dialog.locator('div.rounded-2xl:has(p:has-text("Dugaan Masalah"))').first();
      await kotakHasil.waitFor({ state: 'visible', timeout: 75000 });
      const tSelesaiTunggu = sesi.sekarang();
      const lamaTunggu = tSelesaiTunggu - tMulaiTunggu;

      let pengurangWaktu = 0;
      if (lamaTunggu > 20) {
        const mulaiPotong = Number((tMulaiTunggu + 1.8).toFixed(2));
        const akhirPotong = Number((tSelesaiTunggu - 0.6).toFixed(2));
        pengurangWaktu = akhirPotong - mulaiPotong;
        sesi.potonganTunggu = { mulaiPotong, akhirPotong };
        const kotakDialog = await sesi.kotak(dialog);
        sesi.peristiwa.push({
          t: mulaiPotong,
          aksi: 'tunggu',
          label: 'Menunggu hasil analisis AI',
          kotak: kotakDialog,
        });
      }

      await page.waitForTimeout(500);
      await sesi.pastikanTerlihat(kotakHasil);
      const kHasil = await sesi.kotak(kotakHasil);
      sesi.peristiwa.push({
        t: Number((sesi.sekarang() - pengurangWaktu).toFixed(2)),
        aksi: 'tampil',
        label: 'Hasil deteksi dugaan penyakit',
        kotak: kHasil,
      });
      await page.waitForTimeout(3200);
    },
  },

  {
    id: 'asisten',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page, cfg } = sesi;
      await masukProdArif(sesi);

      // Pastikan persetujuan AI chatbot sudah pernah disetujui sebelum titik mulai klip.
      const fab = page.locator('#tombol-buka-chatbot');
      await fab.waitFor({ state: 'visible', timeout: 15000 });
      const kFab0 = await sesi.kotak(fab);
      await page.mouse.click((kFab0.x + kFab0.w / 2) * cfg.dsf, (kFab0.y + kFab0.h / 2) * cfg.dsf);
      const panel = page.locator('#panel-chatbot');
      await panel.waitFor({ state: 'visible', timeout: 10000 });
      const btnSetuju = panel.getByRole('button', { name: /Saya Setuju/i });
      if (await btnSetuju.isVisible().catch(() => false)) {
        const cb = panel.locator('input[type="checkbox"]').first();
        const kCb = await sesi.kotak(cb);
        await page.mouse.click((kCb.x + kCb.w / 2) * cfg.dsf, (kCb.y + kCb.h / 2) * cfg.dsf);
        await page.waitForTimeout(200);
        const kStj = await sesi.kotak(btnSetuju);
        await page.mouse.click((kStj.x + kStj.w / 2) * cfg.dsf, (kStj.y + kStj.h / 2) * cfg.dsf);
        await page.waitForTimeout(500);
      }
      const btnTutup = page.locator('#tombol-tutup-chatbot');
      const kTutup = await sesi.kotak(btnTutup);
      await page.mouse.click((kTutup.x + kTutup.w / 2) * cfg.dsf, (kTutup.y + kTutup.h / 2) * cfg.dsf);
      await panel.waitFor({ state: 'hidden', timeout: 10000 });
      await page.waitForTimeout(400);

      await sesi.mulaiKlip();

      await sesi.klik(fab, 'Buka asisten Tanya Tani Muda', { jeda: 1000 });
      await panel.waitFor({ state: 'visible', timeout: 10000 });

      const labelOnline = panel.locator('p[title="Terhubung ke AI"], p:has-text("Online")').first();
      await labelOnline.waitFor({ state: 'visible', timeout: 15000 });
      await sesi.tampil(labelOnline, 'Status asisten Online', { tahan: 1200 });

      const gelembungAsisten = panel.locator('div.items-start > div.bg-embun-pagi');
      const jumlahSebelum = await gelembungAsisten.count();

      await sesi.ketik(page.locator('#input-chatbot'), 'Pertanyaan budidaya', 'Berapa umur panen sawi hijau?', {
        jeda: 700,
      });
      await sesi.klik(page.locator('#tombol-kirim-chatbot'), 'Kirim pertanyaan', { jeda: 500 });

      await page.waitForFunction(
        (n) => document.querySelectorAll('#panel-chatbot div.items-start > div.bg-embun-pagi').length > n,
        jumlahSebelum,
        { timeout: 60000 },
      );
      // Gelembung "Sedang mencari…" ikut terhitung; tunggu sampai berganti jawaban asli.
      await page.waitForFunction(
        () => {
          const g = document.querySelectorAll('#panel-chatbot div.items-start > div.bg-embun-pagi');
          const akhir = g[g.length - 1];
          return akhir && !/Sedang mencari/i.test(akhir.textContent ?? '');
        },
        null,
        { timeout: 60000 },
      );
      await page.waitForTimeout(600);
      const jawabanBaru = gelembungAsisten.last();
      await sesi.tampil(jawabanBaru, 'Jawaban asisten budidaya', { tahan: 3200 });
    },
  },

  {
    id: 'pembeli-pesan',
    ukuran: 'desktop',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Imas', /\/pembeli/);
      await sesi.mulaiKlip();

      await sesi.klik(page.getByRole('link', { name: 'Buat pesanan' }), 'Buat pesanan', { jeda: 1500 });
      await sesi.klik(
        page.locator('[role="radiogroup"][aria-label="Pilih komoditas"]').getByRole('radio', { name: 'Sawi hijau' }),
        'Pilih komoditas Sawi hijau',
        { jeda: 700 },
      );
      await sesi.ketik(page.getByLabel('Jumlah per kiriman'), 'Jumlah per kiriman (kg)', '10', { jeda: 700 });
      await sesi.ketik(page.getByLabel(/Harga per kg/i), 'Harga per kg (Rp)', '5000', {
        hapusDulu: true,
        jeda: 900,
      });

      await sesi.klik(page.getByRole('button', { name: /^Lanjut bayar Rp/ }), 'Lanjut bayar uang muka', {
        jeda: 1500,
      });
      await sesi.klik(
        page.locator('[role="group"][aria-label="Hasil yang diperagakan"]').getByRole('button', { name: 'Berhasil' }),
        'Simulasi pembayaran Berhasil',
        { jeda: 700 },
      );
      await sesi.klik(page.getByRole('button', { name: /^Bayar Rp/ }), 'Bayar uang muka', { jeda: 1500 });

      const statusDitahan = page.locator('section.bg-daun-lembut').first();
      await sesi.tampil(statusDitahan, 'Status uang muka ditahan', { tahan: 2200 });
    },
  },

  {
    id: 'petani-ambil',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      await sesi.klik(page.locator('nav[aria-label="Navigasi utama"] a[href="/pesanan"]'), 'Menu Pesanan', {
        jeda: 1500,
      });
      await sesi.klik(page.locator('a[href="/pesanan/pesanan-kafe-bayam"]'), 'Pesanan Kafe Daun Pagi (bayam)', {
        jeda: 1500,
      });

      const lahanCukup = page.locator('div[role="status"]').filter({ hasText: /Lahanmu cukup/i }).first();
      await sesi.tampil(lahanCukup, 'Keterangan Lahanmu cukup', { tahan: 1500 });

      await sesi.klik(page.getByRole('button', { name: /^Ambil .* kg/ }), 'Ambil pesanan bayam', { jeda: 1500 });
      await sesi.klik(page.getByRole('checkbox').first(), 'Centang pernyataan kesanggupan', { jeda: 800 });
      await sesi.klik(page.getByRole('button', { name: 'Setuju' }), 'Setuju kesepakatan', { jeda: 1800 });
    },
  },

  {
    id: 'kiriman-cair',
    ukuran: 'desktop',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Imas', /\/pembeli/);
      await sesi.mulaiKlip();

      const bannerTiba = page.locator('section:has(a[href="/pembeli/kiriman/kiriman-imas-arif-3"])').first();
      await sesi.tampil(bannerTiba, 'Banner kiriman tiba', { tahan: 1100 });
      await sesi.klik(page.getByRole('link', { name: 'Periksa kiriman' }), 'Periksa kiriman', { jeda: 1500 });

      const fotoPetani = page.locator('section:has(h2:text-is("Foto dari petani"))').first();
      await sesi.tampil(fotoPetani, 'Foto panen dari petani', { tahan: 1300 });

      await sesi.klik(page.getByRole('radio', { name: 'Terima semua' }), 'Terima semua', { jeda: 700 });
      await sesi.klik(page.getByRole('button', { name: /^Konfirmasi terima/ }), 'Konfirmasi terima kiriman', {
        jeda: 1500,
      });

      await sesi.klik(page.getByRole('radio', { name: '5 bintang' }), 'Beri 5 bintang', { jeda: 700 });
      await sesi.klik(page.getByRole('button', { name: 'Kirim nilai' }), 'Kirim nilai', { jeda: 1800 });
    },
  },

  {
    id: 'stok-peta-chat',
    ukuran: 'desktop',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Ratna', /\/pembeli/);
      await page.goto(`${URL_LOKAL}/pembeli/peta`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      await sesi.mulaiKlip();

      const pinPetani = page.locator('#wadah-leaflet img.leaflet-marker-icon[src*="2c6e49"]').first();
      if (await pinPetani.isVisible().catch(() => false)) {
        await sesi.klik(pinPetani, 'Titik petani di peta', { jeda: 1500 });
      } else {
        await sesi.klik(page.getByRole('button', { name: /Arif Setiawan/i }).first(), 'Pilih petani Arif Setiawan', {
          jeda: 1500,
        });
      }

      await sesi.klik(
        page.locator('nav[aria-label="Menu pembeli"] a[href="/pembeli/stok"]'),
        'Menu Stok siap jual',
        { jeda: 1500 },
      );

      const kartuStokArif = page.locator('div.rounded-3xl').filter({ hasText: 'Arif Setiawan' }).first();
      await sesi.tampil(kartuStokArif, 'Kartu stok Sawi hijau Arif', { tahan: 1200 });

      await sesi.klik(page.locator('a[aria-label="Chat petani Arif Setiawan"]'), 'Tombol Chat petani', {
        jeda: 1500,
      });
      await page.waitForURL(/\/chat\?id=/, { timeout: 15000 });

      await sesi.ketik(
        page.locator('#masukan-pesan-chat'),
        'Kolom pesan chat',
        'Halo Pak Arif, sawinya siap kirim?',
        { jeda: 700 },
      );
      await sesi.klik(page.locator('#tombol-kirim-pesan'), 'Kirim pesan', { jeda: 1800 });
    },
  },

  {
    id: 'belajar',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      await sesi.klik(page.locator('nav[aria-label="Navigasi utama"] a[href="/belajar"]'), 'Menu Belajar', {
        jeda: 1500,
      });

      const daftarModul = page.locator('section[aria-labelledby="judul-daftar-modul"]').first();
      await sesi.tampil(daftarModul, 'Daftar modul belajar', { tahan: 1500 });

      // Modul Semai punya video contoh; modul pertama masih placeholder "video sedang disiapkan".
      const modulPertama = page.locator('a[aria-label^="Putar modul Semai"]').first();
      await sesi.klik(modulPertama, 'Buka modul belajar', { jeda: 1800 });
      await sesi.tampil(page.locator('main h1').first(), 'Halaman pemutar modul', { tahan: 1600 });
    },
  },

  {
    id: 'pengingat',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      await sesi.klik(page.locator('nav[aria-label="Navigasi utama"] a[href="/kebun"]'), 'Menu Kebun', { jeda: 1200 });
      await sesi.klik(
        page.locator('a[href="/kebun/siklus-arif-hidro/jadwal"]'),
        'Siklus Sawi hijau hidroponik',
        { jeda: 1200 },
      );
      await sesi.klik(page.locator('a[href$="/pengingat"][aria-label="Atur pengingat"]'), 'Atur pengingat', {
        jeda: 1500,
      });

      // Pagi sudah menyala; nyalakan pengingat sore agar pagi dan sore aktif.
      await sesi.klik(page.getByRole('switch', { name: 'Pengingat sore' }), 'Nyalakan pengingat sore', { jeda: 700 });

      // Pilih jam sendiri dengan pemilih Jam/Menit pada pengingat pagi.
      const grupJamPagi = page.locator('[role="group"][aria-label="Jam pengingat pagi"]');
      await sesi.klik(grupJamPagi.getByRole('button', { name: 'Atur sendiri' }), 'Atur jam sendiri', { jeda: 700 });

      const pemilihPagi = page.locator('[role="group"][aria-label="Jam pengingat pagi, ketik sendiri"]');
      await pilihOpsiDropdown(sesi, pemilihPagi.locator('button[id$="-tombol"]').nth(0), 'Pilih Jam pagi', /^06$/);
      await pilihOpsiDropdown(sesi, pemilihPagi.locator('button[id$="-tombol"]').nth(1), 'Pilih Menit pagi', /^30$/);

      // Buat pengingat sendiri "Siram pagi" jam 06:30.
      await sesi.klik(page.getByRole('button', { name: 'Tambah pengingat' }), 'Tambah pengingat sendiri', {
        jeda: 800,
        labelGulir: 'Gulir ke pengingat buatan sendiri',
      });
      await sesi.ketik(page.getByLabel('Apa yang diingatkan'), 'Apa yang diingatkan', 'Siram pagi', { jeda: 700 });

      const pemilihPribadi = page.locator('[role="group"][aria-label="Jam"]').last();
      await pilihOpsiDropdown(sesi, pemilihPribadi.locator('button[id$="-tombol"]').nth(0), 'Jam pengingat', /^06$/);
      await pilihOpsiDropdown(sesi, pemilihPribadi.locator('button[id$="-tombol"]').nth(1), 'Menit pengingat', /^30$/);

      await sesi.klik(page.getByRole('button', { name: 'Simpan pengingat' }), 'Simpan pengingat', { jeda: 1500 });
      await sesi.tampil(page.getByText('Siram pagi').first(), 'Pengingat Siram pagi 06:30', { tahan: 1300 });
    },
  },

  {
    id: 'tema-navbar',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page, cfg } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Arif', /\/beranda/);
      await sesi.mulaiKlip();

      await sesi.klik(page.locator('a[href="/profil"][aria-label="Buka profil"]'), 'Buka Profil', { jeda: 1500 });

      const tombolGelap = page.locator('[role="group"][aria-label="Tema"]').getByRole('button', { name: 'Gelap' });
      await sesi.klik(tombolGelap, 'Ganti tampilan ke Gelap', {
        jeda: 1300,
        labelGulir: 'Gulir ke pengaturan Tampilan',
      });

      const navBeranda = page.locator('nav[aria-label="Navigasi utama"] a[href="/beranda"]');
      await sesi.klik(navBeranda, 'Kembali ke Beranda', { jeda: 1500 });

      // Seret penanda navigasi bawah dari Beranda ke Chat secara pelan.
      const navChat = page.locator('nav[aria-label="Navigasi utama"] a[href="/chat"]');
      const kotakAwal = await sesi.kotak(navBeranda);
      const kotakAkhir = await sesi.kotak(navChat);

      const x0 = (kotakAwal.x + kotakAwal.w / 2) * cfg.dsf;
      const y0 = (kotakAwal.y + kotakAwal.h / 2) * cfg.dsf;
      const x1 = (kotakAkhir.x + kotakAkhir.w / 2) * cfg.dsf;
      const y1 = (kotakAkhir.y + kotakAkhir.h / 2) * cfg.dsf;

      await page.mouse.move(x0, y0, { steps: 20 });
      await page.waitForTimeout(100);
      sesi.peristiwa.push({
        t: sesi.sekarang(),
        aksi: 'ketuk',
        label: 'Awal seret navigasi Beranda',
        kotak: kotakAwal,
      });
      await page.mouse.down();
      await page.waitForTimeout(160);

      const langkahSeret = 48;
      for (let i = 1; i <= langkahSeret; i++) {
        const p = i / langkahSeret;
        await page.mouse.move(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p);
        await page.waitForTimeout(30);
      }

      sesi.peristiwa.push({
        t: sesi.sekarang(),
        aksi: 'ketuk',
        label: 'Akhir seret navigasi Chat',
        kotak: kotakAkhir,
      });
      await page.mouse.up();
      await page.waitForURL(/\/chat/, { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1700);
    },
  },

  {
    id: 'admin',
    ukuran: 'desktop',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Admin', /\/admin/);
      await sesi.mulaiKlip();

      const tabelPembeli = page.getByRole('region', { name: 'Verifikasi pembeli' });
      await sesi.tampil(tabelPembeli, 'Pembeli menunggu verifikasi', { tahan: 1800 });

      const seksiResep = page.locator('section[aria-labelledby="judul-permintaan-resep"]').first();
      await sesi.tampil(seksiResep, 'Daftar permintaan resep', {
        tahan: 1800,
        labelGulir: 'Gulir ke Permintaan resep',
      });

      await sesi.klik(page.locator('nav[aria-label="Menu panel"] a[href="/admin/petani"]'), 'Menu Petani', {
        jeda: 1500,
      });

      const kartuPemulihan = page.locator('section:has(h2:text-is("Permintaan pemulihan akun"))').first();
      await sesi.tampil(kartuPemulihan, 'Kartu permintaan pemulihan akun', { tahan: 1200 });

      await sesi.klik(page.locator('a[href="/admin/petani/petani-budi"]'), 'Proses pemulihan Budi Santoso', {
        jeda: 1500,
      });
      await sesi.klik(page.getByRole('button', { name: 'Setujui dan aktifkan' }), 'Setujui dan aktifkan', {
        jeda: 1800,
      });
      await sesi.tampil(page.getByText('Budi Santoso aktif kembali.'), 'Akun Budi aktif kembali', { tahan: 1400 });
    },
  },

  {
    id: 'akun-nonaktif',
    ukuran: 'hp',
    jalankan: async (sesi) => {
      const { page } = sesi;
      await masukDemoLokal(sesi, 'Masuk sebagai Budi', /\/beranda/);
      await sesi.mulaiKlip();

      await page.waitForTimeout(900);
      const banner = page.locator('main div[role="status"]').filter({ hasText: 'Akunmu dinonaktifkan sementara' }).first();
      await sesi.tampil(banner, 'Banner Akunmu dinonaktifkan sementara', { tahan: 4000 });
      await sesi.gulirBertahap(240, 'Gulir Beranda Budi');
      await page.waitForTimeout(2200);
    },
  },
];

// ---------------------------------------------------------------- eksekusi CLI

function perbaruiDaftarJson() {
  const urutan = DAFTAR_KLIP.map((k) => k.id);
  const berkasAda = new Set(readdirSync(FOOTAGE_DIR));
  const daftar = [];
  for (const id of urutan) {
    if (!berkasAda.has(`${id}.json`) || !berkasAda.has(`${id}.mp4`)) continue;
    const j = JSON.parse(readFileSync(join(FOOTAGE_DIR, `${id}.json`), 'utf8'));
    daftar.push({
      id: j.id,
      jenis: j.jenis,
      durasi: j.durasi,
      viewport: j.viewport,
      video: j.video,
    });
  }
  writeFileSync(join(FOOTAGE_DIR, 'daftar.json'), JSON.stringify(daftar, null, 2) + '\n');
  return daftar;
}

const args = process.argv.slice(2);
const idxKlip = args.indexOf('--klip');
const filterIds =
  idxKlip >= 0 && args[idxKlip + 1]
    ? args[idxKlip + 1].split(',').map((s) => s.trim()).filter(Boolean)
    : null;
const lewatiProd = args.includes('--lokal-saja');

const targetKlip = DAFTAR_KLIP.filter((k) => {
  if (lewatiProd && (k.id === 'deteksi' || k.id === 'asisten')) return false;
  if (filterIds && !filterIds.includes(k.id)) return false;
  return true;
});

if (!targetKlip.length) {
  console.error('Tidak ada klip yang cocok dengan filter.');
  process.exit(1);
}

if (!existsSync(FOTO_SAWI)) {
  console.warn(`Peringatan: foto sawi tidak ditemukan di ${FOTO_SAWI}`);
}

// CHROMIUM_PATH: pakai Chromium yang sudah terpasang bila versi bawaan Playwright belum diunduh.
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
const ringkasan = [];

try {
  for (const klip of targetKlip) {
    const t0 = Date.now();
    process.stdout.write(`▶ Merekam [${klip.id}] (${klip.ukuran}) ... `);
    let sesi = null;
    try {
      sesi = await buatSesi(browser, klip.id, klip.ukuran);
      await klip.jalankan(sesi);
      const jejak = await sesi.selesaiDanSimpan();
      const dtkKerja = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`✓ durasi=${jejak.durasi}s, peristiwa=${jejak.peristiwa.length} (selesai dalam ${dtkKerja}s)`);
      ringkasan.push({ id: klip.id, sukses: true, durasi: jejak.durasi, peristiwa: jejak.peristiwa.length });
    } catch (err) {
      if (sesi) await sesi.ctx.close().catch(() => {});
      const pesan = err instanceof Error ? err.message.split('\n')[0] : String(err);
      console.error(`✗ GAGAL: ${pesan}`);
      ringkasan.push({ id: klip.id, sukses: false, galat: pesan });
    }
  }
} finally {
  await browser.close();
}

const daftar = perbaruiDaftarJson();
console.log(`\nDaftar footage diperbarui: ${daftar.length} klip di docs/video/footage/daftar.json`);
const gagal = ringkasan.filter((r) => !r.sukses);
if (gagal.length) {
  console.error('Klip gagal:', gagal.map((g) => `${g.id} (${g.galat})`).join('; '));
  process.exitCode = 1;
}

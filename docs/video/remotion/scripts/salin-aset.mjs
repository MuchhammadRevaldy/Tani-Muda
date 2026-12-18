import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REMOTION_DIR = resolve(__dirname, '..');
const VIDEO_DIR = resolve(REMOTION_DIR, '..');
const ROOT_DIR = resolve(VIDEO_DIR, '..', '..');
const PUBLIC_DIR = join(REMOTION_DIR, 'public');

const salinFolder = (sumber, tujuan, filter = null) => {
  mkdirSync(tujuan, { recursive: true });
  if (!existsSync(sumber)) return 0;
  let n = 0;
  for (const nama of readdirSync(sumber)) {
    if (filter && !filter(nama)) continue;
    cpSync(join(sumber, nama), join(tujuan, nama), { recursive: true, force: true });
    n++;
  }
  return n;
};

const nFootage = salinFolder(join(VIDEO_DIR, 'footage'), join(PUBLIC_DIR, 'footage'));
const nGambar = salinFolder(join(VIDEO_DIR, 'gambar'), join(PUBLIC_DIR, 'gambar'));
const nSuara = salinFolder(join(VIDEO_DIR, 'suara'), join(PUBLIC_DIR, 'suara'), (f) => /\.(mp3|wav)$/i.test(f));
const nLogo = salinFolder(join(ROOT_DIR, 'frontend', 'public', 'logo'), join(PUBLIC_DIR, 'logo'));

console.log(`Aset tersalin ke public/: footage=${nFootage}, gambar=${nGambar}, suara=${nSuara}, logo=${nLogo}`);

#!/usr/bin/env node
/**
 * Waktu per kata suara S01–S19 untuk ilustrasi yang muncul saat katanya diucapkan.
 * Masukan : public/suara/Sxx.mp3, ../03-naskah-elevenlabs.md (baris setelah "> ")
 * Keluaran: src/data/kata-suara.json { S01: [{ teks, mulai, selesai }], ... } dalam detik.
 *
 * Transkrip memakai whisper.cpp (model small, bahasa id). Teks yang disimpan adalah teks naskah,
 * dijajarkan ke kata ucapan whisper dengan pemrograman dinamis seperti video/scripts/selaraskan-narasi.mjs,
 * supaya salah dengar whisper tidak mengubah teks. Bila whisper gagal, waktu kata diperkirakan rata
 * per suku kata dari durasi audio, dan adegannya dilaporkan.
 *
 * WHISPER_DIR: folder whisper.cpp berisi main.exe dan ggml-small.bin
 * (bawaan: video/.whisper/whisper.cpp milik teaser Oktober).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transcribe } from '@remotion/install-whisper-cpp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REMOTION = resolve(__dirname, '..');
const AKAR = resolve(REMOTION, '..', '..', '..');
const WHISPER = process.env.WHISPER_DIR ?? join(AKAR, 'video', '.whisper', 'whisper.cpp');
const VERSI = '1.5.5';
const BIN = join(REMOTION, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
const ffmpeg = join(BIN, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ffprobe = join(BIN, process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe');
const TEMP = join(REMOTION, 'out', 'whisper');
mkdirSync(TEMP, { recursive: true });

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Naskah: "**S01 · pembuka**" lalu baris "> teks".
const naskah = {};
let idKini = null;
for (const baris of readFileSync(join(REMOTION, '..', '03-naskah-elevenlabs.md'), 'utf-8').split(/\r?\n/)) {
  const m = baris.match(/^\*\*(S\d\d) ·/);
  if (m) idKini = m[1];
  else if (idKini && baris.startsWith('> ')) {
    naskah[idKini] = (naskah[idKini] ? naskah[idKini] + ' ' : '') + baris.slice(2).trim();
  }
}

function mirip(a, b) {
  const x = norm(a);
  const y = norm(b);
  if (x === y) return 1;
  if (!x || !y) return 0;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return 1 - d[x.length][y.length] / Math.max(x.length, y.length);
}

function jajarkan(kataNaskah, ucap) {
  const N = kataNaskah.length;
  const M = ucap.length;
  const LEWAT = 0.6;
  const biaya = Array.from({ length: N + 1 }, () => new Float64Array(M + 1));
  const asal = Array.from({ length: N + 1 }, () => new Int8Array(M + 1));
  for (let i = 1; i <= N; i++) { biaya[i][0] = i * LEWAT; asal[i][0] = 1; }
  for (let j = 1; j <= M; j++) { biaya[0][j] = j * LEWAT; asal[0][j] = 2; }
  for (let i = 1; i <= N; i++)
    for (let j = 1; j <= M; j++) {
      const cocok = biaya[i - 1][j - 1] + (1 - mirip(kataNaskah[i - 1], ucap[j - 1].teks)) * 1.2;
      const hapus = biaya[i - 1][j] + LEWAT;
      const sisip = biaya[i][j - 1] + LEWAT;
      const min = Math.min(cocok, hapus, sisip);
      biaya[i][j] = min;
      asal[i][j] = min === cocok ? 0 : min === hapus ? 1 : 2;
    }
  const pasangan = new Array(N).fill(-1);
  for (let i = N, j = M; i > 0 || j > 0; ) {
    const a = asal[i][j];
    if (i > 0 && j > 0 && a === 0) { pasangan[i - 1] = j - 1; i--; j--; }
    else if (i > 0 && (j === 0 || a === 1)) i--;
    else j--;
  }
  return pasangan;
}

const sukuKata = (w) => Math.max(1, (norm(w).match(/[aiueo]+/g) ?? []).length);

function perkiraanRata(kata, durasi) {
  const total = kata.reduce((n, w) => n + sukuKata(w), 0);
  const awal = 0.15;
  const per = (durasi - awal - 0.3) / total;
  let t = awal;
  return kata.map((w) => {
    const mulai = t;
    t += sukuKata(w) * per;
    return { teks: w, mulai: +mulai.toFixed(2), selesai: +t.toFixed(2) };
  });
}

const hasil = {};
const laporan = [];
for (const id of Object.keys(naskah).sort()) {
  const mp3 = join(REMOTION, 'public', 'suara', `${id}.mp3`);
  if (!existsSync(mp3)) continue;
  const kata = naskah[id].split(/\s+/).filter((w) => norm(w));
  const durasi = Number(
    spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], { encoding: 'utf-8' }).stdout.trim(),
  );
  try {
    const wav = join(TEMP, `${id}.wav`);
    const r = spawnSync(ffmpeg, ['-y', '-v', 'error', '-i', mp3, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    if (r.status !== 0) throw new Error(String(r.stderr));
    const tr = await transcribe({
      inputPath: wav,
      whisperPath: WHISPER,
      whisperCppVersion: VERSI,
      model: 'small',
      modelFolder: WHISPER,
      language: 'id',
      tokenLevelTimestamps: true,
      printOutput: false,
    });
    const ucap = [];
    for (const item of tr.transcription)
      for (const tok of item.tokens) {
        if (tok.text.startsWith('[')) continue;
        if (tok.text.startsWith(' ') || ucap.length === 0)
          ucap.push({ teks: tok.text.trim(), mulai: tok.offsets.from / 1000, selesai: tok.offsets.to / 1000 });
        else {
          const k = ucap[ucap.length - 1];
          k.teks += tok.text;
          k.selesai = tok.offsets.to / 1000;
        }
      }
    const u = ucap.filter((k) => norm(k.teks));
    if (!u.length) throw new Error('transkrip kosong');
    const pasangan = jajarkan(kata, u);
    const terjajar = pasangan.filter((j) => j >= 0).length;
    const keluar = kata.map((w, i) => {
      const j = pasangan[i];
      return { teks: w, mulai: j >= 0 ? u[j].mulai : null, selesai: j >= 0 ? u[j].selesai : null };
    });
    for (let n = 0; n < keluar.length; n++) {
      if (keluar[n].mulai === null) {
        keluar[n].mulai = n ? keluar[n - 1].selesai : 0.1;
        keluar[n].selesai = keluar[n].mulai + 0.3;
      }
      keluar[n].mulai = +keluar[n].mulai.toFixed(2);
      keluar[n].selesai = +keluar[n].selesai.toFixed(2);
    }
    hasil[id] = keluar;
    laporan.push(`${id}: whisper, ${terjajar}/${kata.length} kata terjajar, ${durasi.toFixed(2)} dtk`);
  } catch (e) {
    hasil[id] = perkiraanRata(kata, durasi);
    laporan.push(`${id}: PERKIRAAN suku kata (whisper gagal: ${String(e.message ?? e).split('\n')[0]})`);
  }
}

mkdirSync(join(REMOTION, 'src', 'data'), { recursive: true });
writeFileSync(join(REMOTION, 'src', 'data', 'kata-suara.json'), JSON.stringify(hasil, null, 1) + '\n');
console.log(laporan.join('\n'));

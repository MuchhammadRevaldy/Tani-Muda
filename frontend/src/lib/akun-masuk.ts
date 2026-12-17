/**
 * Aturan isian akun untuk masuk dengan username/email dan sandi. Rumus yang sama dipakai backend
 * (App\Support\AkunMasuk), sehingga pesan di formulir sama dengan penolakan server.
 */
import { berhasil, gagal, type Hasil } from './hasil';

export const PANJANG_SANDI_MIN = 8;
export const PANJANG_SANDI_MAKS = 72;

/** 3–30 karakter: huruf kecil, angka, titik, garis bawah, strip; diawali huruf atau angka. */
export function normalisasiUsername(masukan: string): Hasil<string> {
  const u = masukan.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(u)) return gagal('USERNAME_TIDAK_VALID');
  return berhasil(u);
}

/** Email huruf kecil dengan bentuk nama@domain.tld, paling panjang 191 karakter. */
export function normalisasiEmail(masukan: string): Hasil<string> {
  const e = masukan.trim().toLowerCase();
  if (e.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return gagal('EMAIL_TIDAK_VALID');
  return berhasil(e);
}

/** Sandi 8–72 karakter (batas bcrypt), boleh huruf, angka, dan simbol apa pun. */
export function periksaSandi(sandi: string): Hasil<string> {
  if (sandi.length < PANJANG_SANDI_MIN || sandi.length > PANJANG_SANDI_MAKS)
    return gagal('SANDI_TERLALU_PENDEK');
  return berhasil(sandi);
}

/** Identitas masuk berisi "@" dianggap email, selain itu username. */
export const identitasEmail = (identitas: string) => identitas.includes('@');

/** Samarkan email untuk tampilan: "arif.setiawan@gmail.com" → "ar•••••••••@gmail.com". */
export function samarkanEmail(email: string): string {
  const [nama = '', domain = ''] = email.split('@');
  if (!domain) return email;
  const awal = nama.slice(0, Math.min(2, nama.length));
  return `${awal}${'•'.repeat(Math.max(3, nama.length - awal.length))}@${domain}`;
}

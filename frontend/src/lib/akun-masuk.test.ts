import { describe, expect, it } from 'vitest';
import {
  identitasEmail,
  normalisasiEmail,
  normalisasiUsername,
  periksaSandi,
  samarkanEmail,
} from './akun-masuk';

describe('aturan isian akun', () => {
  it('username: huruf kecil, 3–30 karakter, diawali huruf atau angka', () => {
    expect(normalisasiUsername('  Arif.Setiawan ')).toEqual({ ok: true, nilai: 'arif.setiawan' });
    expect(normalisasiUsername('petani-arif').ok).toBe(true);
    for (const salah of ['ab', '_arif', 'arif setiawan', 'arif@', 'a'.repeat(31)]) {
      expect(normalisasiUsername(salah)).toEqual({ ok: false, galat: 'USERNAME_TIDAK_VALID' });
    }
  });

  it('email: dikecilkan dan harus berbentuk nama@domain', () => {
    expect(normalisasiEmail(' Arif@Gmail.COM ')).toEqual({ ok: true, nilai: 'arif@gmail.com' });
    for (const salah of ['arif', 'arif@gmail', '@gmail.com', 'ar if@gmail.com']) {
      expect(normalisasiEmail(salah).ok).toBe(false);
    }
  });

  it('sandi 8–72 karakter', () => {
    expect(periksaSandi('1234567').ok).toBe(false);
    expect(periksaSandi('12345678').ok).toBe(true);
    expect(periksaSandi('x'.repeat(73)).ok).toBe(false);
  });

  it('identitas berisi @ adalah email; email disamarkan untuk tampilan', () => {
    expect(identitasEmail('arif@gmail.com')).toBe(true);
    expect(identitasEmail('arif')).toBe(false);
    expect(samarkanEmail('arif.setiawan@gmail.com')).toBe('ar•••••••••••@gmail.com');
    expect(samarkanEmail('a@x.id')).toBe('a•••@x.id');
  });
});

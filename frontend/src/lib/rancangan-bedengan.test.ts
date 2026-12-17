import { describe, expect, it } from 'vitest';
import { ATURAN_BEDENGAN, rancangBedengan } from './rancangan-bedengan';

describe('rancangBedengan', () => {
  it('lahan 5 × 25 m untuk cabai: 4 bedengan 0,95 × 24,5 m, 2 baris, 98 tanaman per bedengan', () => {
    const r = rancangBedengan('cabai', 5, 25);
    expect(r).toMatchObject({
      panjangLahan: 25,
      lebarLahan: 5,
      jumlahBedengan: 4,
      lebarBedengan: 0.95,
      panjangBedengan: 24.5,
      barisPerBedengan: 2,
      tanamanPerBaris: 49,
      tanamanPerBedengan: 98,
      totalTanaman: 392,
    });
  });

  it('urutan sisi bebas: 25 × 5 sama dengan 5 × 25', () => {
    expect(rancangBedengan('sawi', 25, 5)).toEqual(rancangBedengan('sawi', 5, 25));
  });

  it('sayuran daun muat lebih banyak baris daripada tanaman buah', () => {
    const daun = rancangBedengan('pakcoy', 5, 25);
    const buah = rancangBedengan('terong', 5, 25);
    expect(daun?.barisPerBedengan).toBe(4);
    expect(buah?.barisPerBedengan).toBe(2);
    expect(daun!.totalTanaman).toBeGreaterThan(buah!.totalTanaman);
  });

  it('lebar bedengan selalu di antara 0,8 dan 1,2 m untuk lahan yang cukup lebar', () => {
    for (const lebar of [0.8, 1, 1.5, 2, 3, 4.2, 5, 7.5, 10]) {
      const r = rancangBedengan('tomat', lebar, 20);
      expect(r).not.toBeNull();
      expect(r!.lebarBedengan).toBeGreaterThanOrEqual(0.8);
      expect(r!.lebarBedengan).toBeLessThanOrEqual(1.2);
      // Bedengan dan parit tidak melebihi lebar lahan.
      expect(
        r!.jumlahBedengan * r!.lebarBedengan + (r!.jumlahBedengan - 1) * 0.4,
      ).toBeLessThanOrEqual(lebar + 0.001);
    }
  });

  it('null untuk tanaman tanpa aturan, lahan terlalu sempit, atau angka tidak sah', () => {
    expect(rancangBedengan('padi', 5, 25)).toBeNull();
    expect(rancangBedengan('cabai', 0.5, 25)).toBeNull();
    expect(rancangBedengan('cabai', 0.9, 1.2)).toBeNull();
    expect(rancangBedengan('cabai', 0, 25)).toBeNull();
    expect(rancangBedengan('cabai', Number.NaN, 25)).toBeNull();
  });

  it('tiap aturan punya saran pendamping dan larangan', () => {
    for (const a of Object.values(ATURAN_BEDENGAN)) {
      expect(a.pendamping.length).toBeGreaterThan(0);
      expect(a.hindari.length).toBeGreaterThan(0);
      expect(a.jarakBaris).toBeGreaterThan(0);
      expect(a.jarakTanam).toBeGreaterThan(0);
    }
  });
});

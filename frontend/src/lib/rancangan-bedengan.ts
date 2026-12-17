/**
 * Rancangan bedengan dari panjang × lebar lahan: berapa bedengan muat, ukuran tiap bedengan, berapa
 * baris dan tanaman per bedengan, ditambah saran tanaman pendamping. Hitungan kasar untuk pemula:
 * bedengan memanjang searah sisi lahan yang lebih panjang, dipisah parit, dengan sisa ujung untuk
 * jalan. Jarak tanam mengikuti kisaran budidaya umum; angka akhirnya perlu dicek di lahan.
 */

export interface AturanBedengan {
  /** Jarak antarbaris dalam bedengan (cm). */
  jarakBaris: number;
  /** Jarak antartanaman dalam satu baris (cm). */
  jarakTanam: number;
  /** Baris terbanyak per bedengan (tanaman buah cukup 2 baris supaya mudah dirawat). */
  barisMaks: number;
  pendamping: string[];
  hindari: string[];
  catatan: string;
}

/** Lebar bedengan yang dianjurkan (m), lebar parit (m), sisa tepi bedengan (cm), jalan di ujung (m). */
export const UKURAN_BEDENGAN = {
  lebarMin: 0.8,
  lebarMaks: 1.2,
  parit: 0.4,
  tepiCm: 10,
  ujung: 0.25,
};

const DAUN_KUBIS = ['Sawi, pakcoy, dan kubis berdekatan: sama-sama disukai ulat daun'];
const TERUNG_TERUNGAN = 'Cabai, tomat, dan terong berdekatan: penyakit layu mudah menular';

export const ATURAN_BEDENGAN: Record<string, AturanBedengan> = {
  sawi: {
    jarakBaris: 20,
    jarakTanam: 20,
    barisMaks: 5,
    pendamping: ['Selada', 'Bawang daun', 'Seledri'],
    hindari: DAUN_KUBIS,
    catatan: 'Bawang daun di tepi bedengan membantu mengusir ulat daun.',
  },
  pakcoy: {
    jarakBaris: 20,
    jarakTanam: 20,
    barisMaks: 5,
    pendamping: ['Selada', 'Bawang daun', 'Seledri'],
    hindari: DAUN_KUBIS,
    catatan: 'Panen cepat (sekitar 30 hari), cocok mengisi bedengan sambil menunggu tanaman buah.',
  },
  bayam: {
    jarakBaris: 20,
    jarakTanam: 10,
    barisMaks: 5,
    pendamping: ['Kangkung', 'Selada', 'Bawang daun'],
    hindari: ['Bedengan yang tergenang air'],
    catatan: 'Bayam bisa ditanam berselang-seling dengan kangkung karena umurnya sama pendek.',
  },
  kangkung: {
    jarakBaris: 20,
    jarakTanam: 15,
    barisMaks: 5,
    pendamping: ['Bayam', 'Selada', 'Bawang daun'],
    hindari: ['Tanaman tinggi di sisi timur bedengan, kangkung butuh sinar matahari penuh'],
    catatan: 'Kangkung suka tanah lembap: siram rutin terutama di musim kemarau.',
  },
  selada: {
    jarakBaris: 20,
    jarakTanam: 20,
    barisMaks: 5,
    pendamping: ['Pakcoy', 'Sawi', 'Bawang daun', 'Mentimun (di bedengan sebelah)'],
    hindari: ['Panas terik tanpa naungan'],
    catatan: 'Selada tahan sedikit naungan, bisa ditanam di sisi teduh tanaman rambat.',
  },
  cabai: {
    jarakBaris: 60,
    jarakTanam: 50,
    barisMaks: 2,
    pendamping: ['Kemangi', 'Bawang daun', 'Bunga tahi kotok (marigold) di ujung bedengan'],
    hindari: [TERUNG_TERUNGAN, 'Jagung di sisi timur, cabai jadi ternaungi'],
    catatan: 'Tanam dua baris zig-zag supaya tiap tanaman dapat sinar dan angin.',
  },
  tomat: {
    jarakBaris: 60,
    jarakTanam: 50,
    barisMaks: 2,
    pendamping: ['Kemangi', 'Bawang daun', 'Bunga tahi kotok (marigold) di ujung bedengan'],
    hindari: [TERUNG_TERUNGAN, 'Jagung: ulat buahnya sama'],
    catatan: 'Pasang ajir sejak awal; dua baris zig-zag memudahkan pemangkasan.',
  },
  terong: {
    jarakBaris: 70,
    jarakTanam: 60,
    barisMaks: 2,
    pendamping: ['Bawang daun', 'Kemangi', 'Kacang panjang (di bedengan sebelah)'],
    hindari: [TERUNG_TERUNGAN],
    catatan: 'Terong tumbuh rimbun, jangan dirapatkan supaya daun bawah tidak lembap.',
  },
  mentimun: {
    jarakBaris: 60,
    jarakTanam: 40,
    barisMaks: 2,
    pendamping: ['Jagung (sebagai pelindung angin)', 'Selada', 'Bawang daun'],
    hindari: ['Melon, semangka, dan labu berdekatan: embun tepungnya sama'],
    catatan: 'Ajir berbentuk huruf A di atas dua baris menghemat tempat.',
  },
  jagung: {
    jarakBaris: 70,
    jarakTanam: 20,
    barisMaks: 2,
    pendamping: ['Kacang panjang atau buncis', 'Mentimun di tepi bedengan'],
    hindari: ['Tomat: ulat buahnya sama', 'Tanaman pendek di sisi barat, jagung menaunginya'],
    catatan: 'Tanam beberapa bedengan berdampingan supaya penyerbukan merata dan tongkol penuh.',
  },
};

export interface RancanganBedengan {
  panjangLahan: number;
  lebarLahan: number;
  jumlahBedengan: number;
  lebarBedengan: number;
  panjangBedengan: number;
  barisPerBedengan: number;
  tanamanPerBaris: number;
  tanamanPerBedengan: number;
  totalTanaman: number;
  luasBedenganM2: number;
  aturan: AturanBedengan;
}

const bulat2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Rancang bedengan untuk lahan `a × b` meter (urutan bebas; sisi panjang jadi arah bedengan).
 * Null bila tanaman belum punya aturan jarak, atau lahan terlalu kecil untuk satu bedengan.
 */
export function rancangBedengan(
  komoditasId: string,
  a: number,
  b: number,
): RancanganBedengan | null {
  const aturan = ATURAN_BEDENGAN[komoditasId];
  if (!aturan || !(a > 0) || !(b > 0)) return null;
  const panjangLahan = Math.max(a, b);
  const lebarLahan = Math.min(a, b);
  const { lebarMin, lebarMaks, parit, tepiCm, ujung } = UKURAN_BEDENGAN;
  const panjangBedengan = panjangLahan - 2 * ujung;
  if (lebarLahan < lebarMin || panjangBedengan < 1) return null;

  // Bedengan selebar mungkin (maks 1,2 m), lalu sisa lebar lahan dibagi rata ke semua bedengan.
  let jumlah = Math.ceil((lebarLahan + parit) / (lebarMaks + parit));
  let lebar = (lebarLahan - (jumlah - 1) * parit) / jumlah;
  if (lebar < lebarMin && jumlah > 1) {
    jumlah -= 1;
    lebar = (lebarLahan - (jumlah - 1) * parit) / jumlah;
  }
  lebar = Math.min(lebar, lebarMaks);

  const baris = Math.max(
    1,
    Math.min(aturan.barisMaks, Math.floor((lebar * 100 - 2 * tepiCm) / aturan.jarakBaris) + 1),
  );
  const perBaris = Math.floor((panjangBedengan * 100 - 2 * tepiCm) / aturan.jarakTanam) + 1;
  const perBedengan = baris * perBaris;

  return {
    panjangLahan,
    lebarLahan,
    jumlahBedengan: jumlah,
    lebarBedengan: Math.floor(lebar * 100) / 100,
    panjangBedengan: bulat2(panjangBedengan),
    barisPerBedengan: baris,
    tanamanPerBaris: perBaris,
    tanamanPerBedengan: perBedengan,
    totalTanaman: perBedengan * jumlah,
    luasBedenganM2: bulat2(jumlah * lebar * panjangBedengan),
    aturan,
  };
}

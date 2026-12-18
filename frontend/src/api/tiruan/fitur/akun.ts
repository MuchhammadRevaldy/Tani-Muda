/** Klien tiruan: akun (OTP, peran, profil), wilayah, notifikasi, berkas. */
import {
  cekLencana,
  DAFTAR_LENCANA,
  hitungPoin,
  levelDariPoin,
  type PeristiwaPoin,
  type StatistikLencana,
} from '../../../lib/level';
import {
  identitasEmail,
  normalisasiEmail,
  normalisasiUsername,
  periksaSandi,
} from '../../../lib/akun-masuk';
import { normalisasiNomorHp } from '../../../lib/nomor-hp';
import { jarakKm } from '../../../lib/jarak';
import { zonaSah, ZONA_BAWAAN } from '../../../lib/zona-waktu';
import type { KlienAkun, KlienBerkas, KlienNotifikasi, KlienWilayah } from '../../klien';
import type { KodeGalatApi } from '../../galat';
import type { Akun, Pengguna, PermintaanPemulihan, TantanganOtp } from '../../tipe';
import type { Konteks } from '../konteks';
import { perbaruiLokasiTiruan } from './peta';

/**
 * Tabel permintaan pemulihan akun. Data tersimpan dari versi lama belum punya tabel ini, jadi
 * dibuat kosong saat pertama dipakai.
 */
export function daftarPemulihan(k: Konteks): PermintaanPemulihan[] {
  return (k.db.pengguna.permintaan_pemulihan ??= []);
}

/**
 * Sandi semua akun data contoh di mode demo (tampil di halaman Akun demo). Pengguna yang daftar
 * atau mengatur ulang sandi memakai sandinya sendiri (disimpan sebagai hash SHA-256 di peramban).
 */
export const SANDI_DEMO = 'tanimuda123';
/** Paling banyak 5 sandi salah per identitas dalam 15 menit. */
const MAKS_GAGAL = 5;
const JENDELA_GAGAL = 15 * 60_000;
/** Kode OTP masuk dan atur ulang sandi dipisah supaya kode yang satu tidak berlaku untuk yang lain. */
export const kunciMasuk = (email: string) => `masuk:${email}`;
export const kunciSandi = (email: string) => `sandi:${email}`;

async function hashSandi(id: string, sandi: string): Promise<string> {
  const data = new TextEncoder().encode(`${id}:${sandi}`);
  const hasil = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hasil)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Batas ukuran foto setelah dikecilkan di HP (arsitektur-backend.md bagian 13). */
export const BATAS_FOTO_BYTE = 2 * 1024 * 1024;
const JENIS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

export function akunDari(k: Konteks, p: Pengguna): Akun {
  return k.salin({
    pengguna: p,
    profil_pembeli: k.db.pengguna.profil_pembeli.find((x) => x.pengguna_id === p.id) ?? null,
  });
}

export function buatKlienAkun(k: Konteks): KlienAkun {
  const nomor = (masukan: string) => k.dariHasil(normalisasiNomorHp(masukan), 'nomor_hp');
  const emailWajib = (masukan: string) => k.dariHasil(normalisasiEmail(masukan ?? ''), 'email');
  const tantanganKosong = (email: string): TantanganOtp => ({
    email,
    kirim_ulang_dalam_detik: 60,
    kedaluwarsa_dalam_detik: 300,
  });
  const tantanganDari = (
    email: string,
    r: { kirimUlangDalamDetik: number; kedaluwarsaDalamDetik: number } | null,
  ): TantanganOtp =>
    r
      ? {
          email,
          kirim_ulang_dalam_detik: r.kirimUlangDalamDetik,
          kedaluwarsa_dalam_detik: r.kedaluwarsaDalamDetik,
        }
      : tantanganKosong(email);
  const galatKirim = (r: { galat: KodeGalatApi; cobaLagiDalamDetik?: number }): never =>
    k.galat(
      r.galat,
      r.cobaLagiDalamDetik !== undefined ? { cobaLagiDalam: r.cobaLagiDalamDetik } : {},
    );
  /**
   * Kirim kode masuk ke email dan catat masuk tertunda (berlaku 10 menit). `pakaiYangAda`: bila
   * kode baru saja dikirim (jeda kirim ulang belum lewat), kode itu dipakai lagi tanpa galat, mis.
   * masuk tepat setelah daftar.
   */
  async function kirimTantangan(email: string, pakaiYangAda = false): Promise<TantanganOtp> {
    const r = await k.otp.kirimKode(kunciMasuk(email));
    const jeda = !r.ok && r.galat === 'TERLALU_SERING' ? r.cobaLagiDalamDetik : undefined;
    if (!r.ok && !(pakaiYangAda && jeda !== undefined && jeda <= 60)) galatKirim(r);
    k.db.sesi.tertunda = { email, sampai: k.jam() + 10 * 60_000 };
    k.simpan();
    if (!r.ok) return { ...tantanganKosong(email), kirim_ulang_dalam_detik: jeda ?? 60 };
    return tantanganDari(email, r.nilai);
  }
  async function sandiCocok(id: string, sandi: string): Promise<boolean> {
    const hash = k.db.sandi[id];
    return hash ? hash === (await hashSandi(id, sandi)) : sandi === SANDI_DEMO;
  }
  return {
    async daftar(m) {
      const salah: Record<string, KodeGalatApi> = {};
      const u = normalisasiUsername(m.username ?? '');
      const e = normalisasiEmail(m.email ?? '');
      const n = normalisasiNomorHp(m.nomor_hp ?? '');
      if (!u.ok) salah.username = u.galat;
      if (!e.ok) salah.email = e.galat;
      if (!n.ok) salah.nomor_hp = n.galat;
      if (!periksaSandi(m.sandi ?? '').ok) salah.sandi = 'SANDI_TERLALU_PENDEK';
      if (m.setuju_privasi !== true) salah.setuju_privasi = 'PRIVASI_WAJIB';
      if (Object.keys(salah).length) k.validasi(salah);
      const semua = k.db.pengguna.pengguna;
      if (u.ok && semua.some((x) => x.username === u.nilai)) k.galat('USERNAME_DIPAKAI');
      if (e.ok && semua.some((x) => x.email === e.nilai)) k.galat('EMAIL_DIPAKAI');
      if (n.ok && semua.some((x) => x.nomor_hp === n.nilai)) k.galat('NOMOR_SUDAH_DIPAKAI');
      const email = (e as { nilai: string }).nilai;
      const p: Pengguna = {
        id: k.idBaru('pengguna'),
        username: (u as { nilai: string }).nilai,
        email,
        email_terverifikasi_pada: null,
        nomor_hp: (n as { nilai: string }).nilai,
        nama: null,
        peran: null,
        wilayah_id: null,
        foto_profil: null,
        status_akun: 'aktif',
        zona_waktu: ZONA_BAWAAN,
        terdaftar_kelompok_tani: false,
        setuju_privasi_pada: k.sekarangIso(),
        versi_privasi: k.db.konfigurasi.versi_privasi,
        dibuat_pada: k.sekarangIso(),
      };
      semua.push(p);
      k.db.sandi[p.id] = await hashSandi(p.id, m.sandi);
      return kirimTantangan(email);
    },

    async masuk(m) {
      const identitas = (m.identitas ?? '').trim().toLowerCase();
      if (!identitas) k.validasi({ identitas: 'VALIDASI' });
      if (!m.sandi) k.validasi({ sandi: 'VALIDASI' });
      const sekarang = k.jam();
      const gagal = (k.db.gagal_masuk[identitas] ?? []).filter((w) => sekarang - w < JENDELA_GAGAL);
      if (gagal.length >= MAKS_GAGAL) {
        k.galat('TERLALU_SERING', {
          cobaLagiDalam: Math.ceil((JENDELA_GAGAL - (sekarang - gagal[0]!)) / 1000),
        });
      }
      const p = k.db.pengguna.pengguna.find((x) =>
        identitasEmail(identitas) ? x.email === identitas : x.username === identitas,
      );
      if (!p || !(await sandiCocok(p.id, m.sandi))) {
        k.db.gagal_masuk[identitas] = [...gagal, sekarang];
        k.simpan();
        k.galat('SANDI_SALAH');
      }
      delete k.db.gagal_masuk[identitas];
      // Akun uji data contoh langsung masuk supaya juri dan demo bisa masuk cepat.
      if (k.db.pengguna.pengguna_uji.some((x) => x.pengguna_id === p.id)) {
        k.db.sesi.pengguna_id = p.id;
        k.db.sesi.tertunda = null;
        k.simpan();
        return { perlu_otp: false, akun: akunDari(k, p), pengguna_baru: p.peran === null };
      }
      return { perlu_otp: true, tantangan: await kirimTantangan(p.email, true) };
    },

    async kirimUlangOtp(m) {
      const email = emailWajib(m.email);
      const t = k.db.sesi.tertunda;
      if (!t || t.email !== email || k.jam() > t.sampai) k.galat('OTP_KEDALUWARSA');
      return kirimTantangan(email);
    },

    async verifikasiOtp(m) {
      const email = emailWajib(m.email);
      if (!/^\d{6}$/.test(m.kode ?? '')) k.validasi({ kode: 'OTP_SALAH' });
      const t = k.db.sesi.tertunda;
      if (!t || t.email !== email || k.jam() > t.sampai) k.galat('OTP_KEDALUWARSA');
      const r = await k.otp.verifikasi(kunciMasuk(email), m.kode);
      if (!r.ok) k.galat(r.galat);
      const p = k.milik(k.db.pengguna.pengguna, (x) => x.email === email);
      p.email_terverifikasi_pada ??= k.sekarangIso();
      k.db.sesi.pengguna_id = p.id;
      k.db.sesi.tertunda = null;
      k.simpan();
      return { akun: akunDari(k, p), pengguna_baru: p.peran === null };
    },

    async lupaSandi(m) {
      const email = emailWajib(m.email);
      const ada = k.db.pengguna.pengguna.some((x) => x.email === email);
      // Jawaban sama walau email tidak terdaftar, supaya daftar email tidak bisa ditebak.
      if (!ada) return tantanganKosong(email);
      const r = await k.otp.kirimKode(kunciSandi(email));
      if (!r.ok) galatKirim(r);
      return tantanganDari(email, r.ok ? r.nilai : null);
    },

    async aturUlangSandi(m) {
      const email = emailWajib(m.email);
      if (!/^\d{6}$/.test(m.kode ?? '')) k.validasi({ kode: 'OTP_SALAH' });
      if (!periksaSandi(m.sandi_baru ?? '').ok) k.validasi({ sandi_baru: 'SANDI_TERLALU_PENDEK' });
      const p = k.db.pengguna.pengguna.find((x) => x.email === email);
      if (!p) k.galat('OTP_KEDALUWARSA');
      const r = await k.otp.verifikasi(kunciSandi(email), m.kode);
      if (!r.ok) k.galat(r.galat);
      k.db.sandi[p.id] = await hashSandi(p.id, m.sandi_baru);
      k.simpan();
    },

    async keluar() {
      k.db.sesi.pengguna_id = null;
      k.simpan();
    },

    async ambil() {
      const p = k.penggunaSesi();
      return p ? akunDari(k, p) : null;
    },

    async pilihPeran(m) {
      const p = k.penggunaMasuk();
      if (p.peran !== null) k.galat('STATUS_TIDAK_SESUAI');
      if (!['petani', 'pembeli', 'mentor'].includes(m.peran)) k.validasi({ peran: 'VALIDASI' });
      if (!m.nama?.trim()) k.validasi({ nama: 'VALIDASI' });
      if (m.peran === 'petani' && !k.wilayah(m.wilayah_id))
        k.validasi({ wilayah_id: 'WILAYAH_WAJIB' });
      if (m.wilayah_id && !k.wilayah(m.wilayah_id)) k.validasi({ wilayah_id: 'TIDAK_DITEMUKAN' });
      if (m.peran === 'petani' && !k.wilayahTersedia(m.wilayah_id))
        k.validasi({ wilayah_id: 'WILAYAH_BELUM_TERSEDIA' });
      p.peran = m.peran;
      p.nama = m.nama.trim();
      p.wilayah_id = m.wilayah_id ?? null;
      k.simpan();
      return akunDari(k, p);
    },

    async ubahProfil(m) {
      const p = k.penggunaMasuk();
      if (m.nama !== undefined && !m.nama.trim()) k.validasi({ nama: 'VALIDASI' });
      if (m.wilayah_id !== undefined && !k.wilayah(m.wilayah_id))
        k.validasi({ wilayah_id: 'TIDAK_DITEMUKAN' });
      if (m.wilayah_id !== undefined && p.peran === 'petani' && !k.wilayahTersedia(m.wilayah_id))
        k.validasi({ wilayah_id: 'WILAYAH_BELUM_TERSEDIA' });
      if (m.zona_waktu !== undefined && !zonaSah(m.zona_waktu))
        k.validasi({ zona_waktu: 'VALIDASI' });
      if (m.nama !== undefined) p.nama = m.nama.trim();
      if (m.wilayah_id !== undefined) p.wilayah_id = m.wilayah_id;
      if (m.zona_waktu !== undefined) p.zona_waktu = m.zona_waktu;
      if (m.terdaftar_kelompok_tani !== undefined)
        p.terdaftar_kelompok_tani = m.terdaftar_kelompok_tani === true;
      if (m.foto_profil !== undefined) p.foto_profil = m.foto_profil;
      k.simpan();
      return akunDari(k, p);
    },

    async kirimOtpNomorBaru(m) {
      const p = k.penggunaMasuk();
      const nomorHp = nomor(m.nomor_hp);
      if (nomorHp === p.nomor_hp) k.validasi({ nomor_hp: 'NOMOR_SAMA' });
      if (k.db.pengguna.pengguna.some((x) => x.nomor_hp === nomorHp))
        k.galat('NOMOR_SUDAH_DIPAKAI');
      const r = await k.otp.kirimKode(nomorHp);
      if (!r.ok)
        k.galat(
          r.galat,
          r.cobaLagiDalamDetik !== undefined ? { cobaLagiDalam: r.cobaLagiDalamDetik } : {},
        );
      return {
        nomor_hp: nomorHp,
        kirim_ulang_dalam_detik: r.nilai.kirimUlangDalamDetik,
        kedaluwarsa_dalam_detik: r.nilai.kedaluwarsaDalamDetik,
      };
    },

    async gantiNomorHp(m) {
      const p = k.penggunaMasuk();
      const nomorHp = nomor(m.nomor_hp);
      if (nomorHp === p.nomor_hp) k.validasi({ nomor_hp: 'NOMOR_SAMA' });
      if (!/^\d{6}$/.test(m.kode)) k.validasi({ kode: 'OTP_SALAH' });
      // Dicek lagi saat verifikasi: nomor bisa saja dipakai orang lain setelah kode dikirim.
      if (k.db.pengguna.pengguna.some((x) => x.nomor_hp === nomorHp))
        k.galat('NOMOR_SUDAH_DIPAKAI');
      const r = await k.otp.verifikasi(nomorHp, m.kode);
      if (!r.ok) k.galat(r.galat);
      p.nomor_hp = nomorHp;
      k.simpan();
      return akunDari(k, p);
    },

    async catatanSaya() {
      const p = k.wajibPeran('petani');
      return k.salin(k.db.pengguna.catatan_petani.filter((c) => c.petani_id === p.id));
    },

    async pemulihanSaya() {
      const p = k.penggunaMasuk();
      const milik = daftarPemulihan(k).filter((x) => x.pengguna_id === p.id);
      return milik.length ? k.salin(milik[milik.length - 1]!) : null;
    },

    async ajukanPemulihan(m) {
      const p = k.penggunaMasuk();
      const pesan = (m.pesan ?? '').trim();
      if (pesan.length < 10 || pesan.length > 500) k.validasi({ pesan: 'VALIDASI' });
      if (p.status_akun !== 'dinonaktifkan_sementara') k.galat('STATUS_TIDAK_SESUAI');
      const daftar = daftarPemulihan(k);
      if (daftar.some((x) => x.pengguna_id === p.id && x.status === 'menunggu'))
        k.galat('STATUS_TIDAK_SESUAI');
      const x: PermintaanPemulihan = {
        id: k.idBaru('pemulihan'),
        pengguna_id: p.id,
        pesan,
        status: 'menunggu',
        catatan_admin: null,
        diproses_pada: null,
        dibuat_pada: k.sekarangIso(),
      };
      daftar.push(x);
      k.simpan();
      return k.salin(x);
    },

    async simpanProfilPembeli(m) {
      const p = k.wajibPeran('pembeli');
      const salah: Record<string, 'VALIDASI' | 'TIDAK_DITEMUKAN'> = {};
      if (!m.nama_usaha?.trim()) salah.nama_usaha = 'VALIDASI';
      if (!m.alamat?.trim()) salah.alamat = 'VALIDASI';
      if (!k.wilayah(m.wilayah_id)) salah.wilayah_id = 'TIDAK_DITEMUKAN';
      if (Object.keys(salah).length) k.validasi(salah);
      const daftar = k.db.pengguna.profil_pembeli;
      const lama = daftar.find((x) => x.pengguna_id === p.id);
      const baru = {
        pengguna_id: p.id,
        nama_usaha: m.nama_usaha.trim(),
        jenis_usaha: m.jenis_usaha,
        alamat: m.alamat.trim(),
        wilayah_id: m.wilayah_id,
        foto_tempat_usaha: m.foto_tempat_usaha ?? null,
        // Data usaha berubah → perlu diverifikasi ulang, kecuali sudah terverifikasi.
        status_verifikasi:
          lama?.status_verifikasi === 'terverifikasi'
            ? ('terverifikasi' as const)
            : ('menunggu' as const),
        alasan_ditolak: null,
      };
      if (lama) Object.assign(lama, baru);
      else daftar.push(baru);
      k.simpan();
      return k.salin(baru);
    },

    async level() {
      const p = k.penggunaMasuk();
      const peran = (p.peran === 'pembeli' ? 'pembeli' : 'petani') as 'petani' | 'pembeli';

      const siklus = k.db.kebun.siklus.filter((s) => s.petani_id === p.id);
      const siklusIds = new Set(siklus.map((s) => s.id));
      const siklusAktif = siklus.filter(
        (s) => s.status === 'rencana' || s.status === 'aktif',
      ).length;
      const siklusSelesai = siklus.filter((s) => s.status === 'selesai').length;

      const tugasSelesai = k.db.kebun.tugas.filter(
        (t) => siklusIds.has(t.siklus_id) && t.status === 'selesai',
      );
      let tugasTepatWaktu = 0;
      let tugasTerlambat = 0;
      let jumlahFoto = 0;

      for (const t of tugasSelesai) {
        if (t.foto) jumlahFoto++;
        if (t.selesai_pada) {
          const batas = new Date(t.tanggal + 'T23:59:59Z').getTime() + 86400000;
          const selesai = new Date(t.selesai_pada).getTime();
          if (selesai <= batas) {
            tugasTepatWaktu++;
          } else {
            tugasTerlambat++;
          }
        }
      }

      const jumlahPengukuran = (k.db.kebun.hasil_pengukuran ?? []).filter((m) =>
        siklusIds.has(m.siklus_id),
      ).length;
      const progresModul = (k.db.kebun.progres_modul ?? []).filter((m) => m.pengguna_id === p.id);
      const modulSelesai = progresModul.length;

      const alokasiPetani = k.db.pesanan.alokasi.filter((a) => a.petani_id === p.id);
      const alokasiIds = new Set(alokasiPetani.map((a) => a.id));
      const kirimanDiterima = k.db.pesanan.pengiriman.filter(
        (kirim) =>
          kirim.status === 'diterima' &&
          (alokasiIds.has(kirim.alokasi_id) || kirim.pesanan_id === p.id),
      ).length;

      const ulasan = k.db.pesanan.rating.filter((r) => r.penerima_id === p.id);
      const ratingBintangLima = ulasan.filter((r) => r.nilai === 5).length;
      const rataRataRating =
        ulasan.length > 0 ? ulasan.reduce((acc, r) => acc + r.nilai, 0) / ulasan.length : 0;
      const jumlahUlasan = ulasan.length;

      const pesananSaya = k.db.pesanan.pesanan.filter((pesan) => pesan.pembeli_id === p.id);
      const pesananDibayar = pesananSaya.filter((pesan) =>
        ['dibayar', 'diproses', 'dikirim', 'selesai'].includes(pesan.status),
      ).length;
      const pesananSelesai = pesananSaya.filter((pesan) => pesan.status === 'selesai').length;

      const peristiwa: PeristiwaPoin = {
        tugas_tepat_waktu: tugasTepatWaktu,
        tugas_terlambat: tugasTerlambat,
        foto_bukti: jumlahFoto,
        pengukuran_ph_ppm: jumlahPengukuran,
        modul_selesai: modulSelesai,
        siklus_selesai: siklusSelesai,
        kiriman_diterima: kirimanDiterima,
        rating_bintang_lima: ratingBintangLima,
      };

      const poin = hitungPoin(peristiwa);
      const hasilLevel = levelDariPoin(poin);

      const statistikLencana: StatistikLencana = {
        siklus_aktif: siklusAktif,
        siklus_selesai: siklusSelesai,
        hari_berturut_tepat_waktu: Math.min(7, tugasTepatWaktu),
        jumlah_foto: jumlahFoto,
        jumlah_pengukuran: jumlahPengukuran,
        modul_per_metode_selesai: modulSelesai >= 6,
        kiriman_diterima_penuh: kirimanDiterima,
        rata_rata_rating: rataRataRating,
        jumlah_ulasan: jumlahUlasan,
        pesanan_dibayar: pesananDibayar,
        pesanan_selesai: pesananSelesai,
      };

      const hasilLencana = cekLencana(peran, statistikLencana);
      const lencanaDiraih = hasilLencana.diraih.map((kode) => {
        const def = DAFTAR_LENCANA.find((d) => d.kode === kode);
        return {
          kode,
          nama: def ? def.nama : kode,
          diraih_pada: k.sekarangIso(),
          baru: false,
        };
      });

      return {
        poin,
        level: hasilLevel.level,
        ikon: hasilLevel.ikon,
        level_berikutnya: hasilLevel.levelBerikutnya,
        ikon_berikutnya: hasilLevel.ikonBerikutnya,
        poin_ke_berikutnya: hasilLevel.poinKeBerikutnya,
        persen_kemajuan: hasilLevel.persenKemajuan,
        lencana: lencanaDiraih,
        lencana_terkunci: hasilLencana.terkunci,
      };
    },

    async setujuAi() {
      const p = k.penggunaMasuk();
      const sekarang = k.sekarangIso();
      p.setuju_ai_pada = sekarang;
      k.simpan();
      return { setuju_ai_pada: sekarang };
    },

    perbaruiLokasi(m) {
      return perbaruiLokasiTiruan(k, m);
    },
  };
}

export function buatKlienWilayah(k: Konteks): KlienWilayah {
  return {
    async daftar(p = {}) {
      k.penggunaMasuk();
      const cari = p.cari?.trim().toLowerCase();
      // Hanya tampilkan wilayah Jawa Tengah (kode 33) sesuai konfigurasi wilayah_provinsi_aktif
      const jateng = k.db.wilayah.filter((w) => w.id.startsWith('33.'));
      // Desa yang tersedia di pilot lebih dulu (D-57); di dalamnya desa yang namanya cocok dengan
      // kata cari (sama persis, diawali, memuat) sebelum yang hanya cocok kecamatannya (D-58).
      const cocok = (desa: string) => {
        const d = desa.toLowerCase();
        if (!cari) return 0;
        return d === cari ? 0 : d.startsWith(cari) ? 1 : d.includes(cari) ? 2 : 3;
      };
      const hasil = jateng
        .filter(
          (w) =>
            !cari ||
            w.desa.toLowerCase().includes(cari) ||
            w.kecamatan.toLowerCase().includes(cari),
        )
        .map((w) => k.wilayahKeluar(w))
        .sort(
          (a, b) =>
            Number(b.tersedia_pilot) - Number(a.tersedia_pilot) ||
            cocok(a.desa) - cocok(b.desa) ||
            a.desa.localeCompare(b.desa, 'id'),
        );
      return k.halaman(hasil, p);
    },
    async kabupaten() {
      k.penggunaMasuk();
      const petaKab = new Map<
        string,
        {
          id: string;
          nama: string;
          provinsi_id: string;
          lintang: number | null;
          bujur: number | null;
        }
      >();
      for (const w of k.db.wilayah) {
        if (!w.id.startsWith('33.')) continue;
        const parts = w.id.split('.');
        const id = `${parts[0]}.${parts[1]}`;
        if (!petaKab.has(id)) {
          petaKab.set(id, {
            id,
            nama: w.kabupaten,
            provinsi_id: parts[0] ?? '33',
            lintang: w.lintang,
            bujur: w.bujur,
          });
        }
      }
      return Array.from(petaKab.values()).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    },
    async kecamatan(kabupatenId: string) {
      k.penggunaMasuk();
      if (!kabupatenId) {
        k.validasi({ kabupaten: 'VALIDASI' });
      }
      const petaKec = new Map<
        string,
        {
          id: string;
          nama: string;
          kabupaten_id: string;
          lintang: number | null;
          bujur: number | null;
          koordinat_perkiraan?: boolean;
        }
      >();
      for (const w of k.db.wilayah) {
        if (!w.id.startsWith(`${kabupatenId}.`)) continue;
        const parts = w.id.split('.');
        const id = `${parts[0]}.${parts[1]}.${parts[2]}`;
        if (!petaKec.has(id)) {
          petaKec.set(id, {
            id,
            nama: w.kecamatan,
            kabupaten_id: kabupatenId,
            lintang: w.lintang,
            bujur: w.bujur,
            koordinat_perkiraan: true,
          });
        }
      }
      return Array.from(petaKec.values()).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    },
    async desa(kecamatanId: string, cari?: string) {
      k.penggunaMasuk();
      if (!kecamatanId) {
        k.validasi({ kecamatan: 'VALIDASI' });
      }
      const kata = cari?.trim().toLowerCase();
      return k.db.wilayah
        .filter((w) => w.id.startsWith(`${kecamatanId}.`))
        .filter((w) => !kata || w.desa.toLowerCase().includes(kata))
        .map((w) => k.wilayahKeluar(w))
        .sort((a, b) => a.desa.localeCompare(b.desa, 'id'));
    },
    async terdekat(lintang: number, bujur: number) {
      k.penggunaMasuk();
      const daftar = k.db.wilayah.filter((w) => w.lintang !== null && w.bujur !== null);
      if (daftar.length === 0) {
        k.galat('TIDAK_DITEMUKAN');
      }
      let terdekat = daftar[0]!;
      let minJarak = Infinity;
      for (const w of daftar) {
        const j = jarakKm({ lintang, bujur }, { lintang: w.lintang!, bujur: w.bujur! });
        if (j < minJarak) {
          minJarak = j;
          terdekat = w;
        }
      }
      const hasil = k.wilayahKeluar(terdekat);
      return { ...hasil, jarak_km: Math.round(minJarak * 100) / 100 };
    },
    async ambil(id) {
      k.penggunaMasuk();
      return k.wilayahKeluar(k.milik(k.db.wilayah, (x) => x.id === id));
    },
  };
}

export function buatKlienNotifikasi(k: Konteks): KlienNotifikasi {
  return {
    async simpanLangganan(m) {
      const p = k.penggunaMasuk();
      if (!m.endpoint || !m.keys?.p256dh || !m.keys?.auth) k.validasi({ endpoint: 'VALIDASI' });
      k.db.langganan = k.db.langganan.filter((l) => l.endpoint !== m.endpoint);
      k.db.langganan.push({ ...m, pengguna_id: p.id });
      k.simpan();
    },
    async hapusLangganan(endpoint) {
      const p = k.penggunaMasuk();
      k.db.langganan = k.db.langganan.filter(
        (l) => !(l.endpoint === endpoint && l.pengguna_id === p.id),
      );
      k.simpan();
    },
  };
}

export function buatKlienBerkas(k: Konteks): KlienBerkas {
  return {
    async unggah(m) {
      k.penggunaMasuk();
      if (!JENIS_FOTO.includes(m.jenis)) k.validasi({ jenis: 'VALIDASI' });
      if (typeof m.isi !== 'string' || !m.isi.startsWith(`data:${m.jenis}`))
        k.validasi({ isi: 'VALIDASI' });
      // Perkiraan ukuran isi base64.
      const ukuran = Math.floor(
        ((m.isi as string).length - (m.isi as string).indexOf(',') - 1) * 0.75,
      );
      if (ukuran > BATAS_FOTO_BYTE) k.validasi({ isi: 'VALIDASI' });
      // Tiruan: data URL dipakai langsung sebagai URL tampilan (backend: URL bertanda tangan).
      return { id: k.idBaru('berkas'), url: m.isi as string, jenis: m.jenis, ukuran_byte: ukuran };
    },
  };
}

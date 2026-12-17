/**
 * Teks halaman Masuk, Daftar, dan Lupa sandi. Masuk dengan username atau email dan sandi, lalu
 * kode OTP dari email (akun uji data contoh langsung masuk).
 */
export const teksMasuk = {
  altIlustrasi: 'Kebun sayur di pagi hari',
  judul: 'Masuk ke Tani Muda',
  sub: 'Pakai username atau email dan sandimu.',
  labelIdentitas: 'Username atau email',
  contohIdentitas: 'Contoh: arif.tani atau arif@gmail.com',
  labelSandi: 'Sandi',
  tampilkanSandi: 'Tampilkan sandi',
  lupaSandi: 'Lupa sandi?',
  masuk: 'Masuk',
  memeriksaSandi: 'Memeriksa…',
  isiIdentitasDulu: 'Isi username atau email dulu',
  isiSandiDulu: 'Isi sandi dulu',
  belumPunyaAkun: 'Belum punya akun?',
  daftar: 'Daftar',
  // langkah kode OTP
  judulKode: 'Masukkan kode dari email',
  subKode: (email: string) => `Kode 6 angka sudah dikirim ke ${email}. Cek juga folder Spam.`,
  verifikasi: 'Masuk',
  memeriksa: 'Memeriksa kode…',
  isiKodeDulu: 'Isi 6 angka kode dari email dulu',
  kodeBaruTerkirim: 'Kode baru sudah dikirim.',
  kembaliKeSandi: 'Ganti akun',
  gagalUmum: 'Belum berhasil. Periksa sinyal, lalu coba lagi.',
  aturan: {
    awal: 'Dengan masuk, kamu setuju dengan ',
    tautan: 'aturan pakai',
    akhir: ' Tani Muda.',
  },
  catatanPembeli: 'Pembeli dari katering atau restoran juga masuk lewat halaman ini.',
  kembaliKeAwal: 'Kembali ke halaman awal',
  privasi: {
    centang: 'Saya setuju dengan kebijakan privasi Tani Muda',
    baca: 'Baca kebijakan privasi (draf)',
  },
} as const;

export const teksDaftar = {
  judul: 'Buat akun Tani Muda',
  sub: 'Kode untuk memastikan email akan dikirim setelah ini.',
  labelUsername: 'Username',
  bantuanUsername: 'Huruf kecil, angka, titik, garis bawah, atau strip. Contoh: arif.tani',
  labelEmail: 'Email',
  contohEmail: 'nama@gmail.com',
  labelNomor: 'Nomor HP',
  contohNomor: 'Contoh: 0812 3456 7890',
  bantuanNomor: 'Untuk dihubungi pembeli atau petani lewat WhatsApp.',
  labelSandi: 'Sandi',
  bantuanSandi: 'Minimal 8 karakter.',
  labelUlangiSandi: 'Ulangi sandi',
  daftar: 'Daftar',
  mendaftar: 'Membuat akun…',
  sudahPunyaAkun: 'Sudah punya akun?',
  keMasuk: 'Masuk',
  judulKode: 'Pastikan emailmu',
} as const;

export const teksLupaSandi = {
  judul: 'Lupa sandi',
  sub: 'Isi email akunmu. Kode untuk membuat sandi baru akan dikirim ke email itu.',
  labelEmail: 'Email',
  kirimKode: 'Kirim kode',
  mengirim: 'Mengirim kode…',
  judulSandiBaru: 'Buat sandi baru',
  subSandiBaru: (email: string) =>
    `Bila ${email} terdaftar, kode 6 angka sudah dikirim ke sana. Cek juga folder Spam.`,
  labelSandiBaru: 'Sandi baru',
  simpan: 'Simpan sandi baru',
  menyimpan: 'Menyimpan…',
  berhasil: 'Sandi baru tersimpan. Silakan masuk dengan sandi baru.',
  keMasuk: 'Kembali ke Masuk',
} as const;

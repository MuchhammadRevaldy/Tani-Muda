/** Teks halaman Kabar: pembaruan aplikasi dan kabar harga dari berita. */
export const teksKabar = {
  judul: 'Kabar',
  keterangan: 'Pembaruan Tani Muda dan kabar harga panen dari berita.',
  tombol: 'Kabar',
  tombolBaru: 'Kabar, ada pembaruan baru',
  pembaruan: 'Pembaruan Tani Muda',
  baru: 'Baru',
  berita: 'Kabar harga dari berita',
  beritaKet: 'Harga pasar yang diberitakan media, bukan harga di tingkat petani.',
  beritaKosong: 'Belum ada kabar harga dari berita.',
  bacaBerita: 'Baca berita',
} as const;

/** Pembaruan aplikasi, terbaru di atas. `id` urut waktu; titik "baru" muncul sampai halaman dibuka. */
export const PEMBARUAN = [
  {
    id: '2026-12-18-resep',
    tanggal: '2026-12-18',
    judul: 'Resep baru dan perkiraan bedengan',
    isi: 'Pakcoy, mentimun, terong, dan jagung manis kini bisa ditanam. Saat memilih cara tanam bedengan, isi panjang dan lebar lahan untuk melihat jumlah bedengan, daya tampung tanaman, dan jarak tanam.',
  },
  {
    id: '2026-12-18-tampilan',
    tanggal: '2026-12-18',
    judul: 'Mode gelap',
    isi: 'Pilih tema terang, gelap, atau ikuti HP di Profil, bagian Tampilan.',
  },
  {
    id: '2026-12-18-pengingat',
    tanggal: '2026-12-18',
    judul: 'Atur jam pengingat sendiri',
    isi: 'Jam pengingat pagi dan sore bisa diketik sendiri. Tambahkan juga pengingatmu sendiri, misalnya beli pupuk setiap Sabtu.',
  },
  {
    id: '2026-12-17-push',
    tanggal: '2026-12-17',
    judul: 'Pengingat lewat HP dan pintasan aplikasi',
    isi: 'Nyalakan pengingat di Profil, bagian Notifikasi di HP ini. Pasang Tani Muda ke Layar Utama, lalu tekan lama ikonnya untuk membuka Tugas hari ini langsung.',
  },
] as const;

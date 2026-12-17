/** Teks pusat notifikasi /profil/notifikasi ([AG-19]). */
import { teksBeranda } from './beranda';

export const teksNotifikasi = {
  judul: 'Notifikasi',
  keterangan: 'Izin pengingat di perangkat ini dan jadwal pengingat tiap siklus.',
  kembali: 'Profil',
  izinJudul: 'Izin notifikasi di perangkat ini',
  status: {
    granted: 'Diizinkan',
    denied: 'Diblokir',
    default: 'Belum ditanya',
    'tidak-didukung': 'Tidak didukung',
  },
  isi: {
    // Tanpa server push (data tiruan atau kunci VAPID belum diatur), tugas tetap tampil di Beranda.
    granted:
      'Pengingat lewat HP butuh Tani Muda tersambung ke server. Untuk sekarang, tugas hari ini tampil di Beranda.',
    denied: 'Pengingat tidak bisa muncul. Nyalakan lagi lewat pengaturan browser:',
    default:
      'Tani Muda belum pernah meminta izin di perangkat ini. Izinkan supaya tugas tidak terlewat.',
    'tidak-didukung':
      'Browser ini belum bisa menampilkan notifikasi. Buka Tani Muda tiap pagi untuk melihat tugas.',
  },
  cara: teksBeranda.pengingatMati.cara,
  izinkan: 'Izinkan notifikasi',
  memintaIzin: 'Meminta izin…',
  // Web push di perangkat ini ([AG-59])
  push: {
    aktif:
      'Pengingat aktif di HP ini. Setiap pagi, tugas kebun hari ini muncul sebagai notifikasi.',
    belum: 'Izin sudah ada. Nyalakan pengingat supaya tugas pagi muncul di HP ini.',
    nyalakan: 'Nyalakan pengingat di HP ini',
    matikan: 'Matikan pengingat di HP ini',
    memproses: 'Sebentar…',
    gagal: 'Pengingat belum bisa dinyalakan. Periksa sinyal, lalu coba lagi.',
  },
  pasangDulu: {
    judul: 'Pasang Tani Muda di Layar Utama dulu',
    isi: 'Di iPhone, pengingat hanya muncul dari Tani Muda yang sudah dipasang. Caranya:',
    cara: [
      'Buka Tani Muda di Safari.',
      'Ketuk tombol Bagikan (kotak dengan panah ke atas).',
      'Pilih Tambahkan ke Layar Utama, lalu ketuk Tambah.',
      'Buka Tani Muda dari ikon baru di Layar Utama, lalu nyalakan pengingat di halaman ini.',
    ],
  },
} as const;

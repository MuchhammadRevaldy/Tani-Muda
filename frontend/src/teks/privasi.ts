/**
 * Teks kebijakan privasi. MASIH DRAF (D-30): menunggu tinjauan pembimbing dan ahli hukum, dan wajib
 * tampil dengan label draf di mana pun teks ini dibaca pengguna.
 */
export const teksPrivasi = {
  judul: 'Kebijakan privasi',
  labelDraf: 'Draf: menunggu tinjauan pembimbing dan ahli hukum',
  pengantar: 'Isinya masih bisa berubah sebelum Tani Muda dipakai di luar uji coba.',
  butir: [
    'Yang disimpan: username, email, nomor HP, nama, desa, lahan dan siklus tanam, foto yang kamu unggah, serta catatan pesanan dan pembayaran. Sandi hanya disimpan dalam bentuk acak (hash), tidak bisa dibaca siapa pun.',
    'Titik lokasi lahan hanya terlihat olehmu dan admin. Pembeli hanya melihat nama desa dan jarak.',
    'Email dipakai untuk mengirim kode masuk dan atur ulang sandi. Email dan nomor HP tidak ditampilkan ke pengguna lain, kecuali nomor HP saat kamu memilih dihubungi lewat WhatsApp.',
    'Data tidak dijual dan tidak diberikan ke pihak lain, kecuali untuk memproses pembayaran atau bila diwajibkan hukum.',
    'Kamu bisa meminta datamu dihapus lewat kontak admin.',
  ],
  versi: (versi: string) => `Versi ${versi}`,
} as const;

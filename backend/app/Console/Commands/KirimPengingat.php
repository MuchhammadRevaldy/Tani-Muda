<?php

namespace App\Console\Commands;

use App\Domain\Pengingat\LayananPengingat;
use App\Domain\Pengingat\PengirimPush;
use App\Models\LanggananNotifikasi;
use App\Models\Pengguna;
use Illuminate\Console\Command;

/**
 * Pengingat pagi, sore, dan buatan sendiri lewat web push; dijadwalkan setiap menit di
 * routes/console.php. `--rinci` menampilkan alasan bila tidak ada yang terkirim: kunci VAPID dan
 * akun yang sudah menyalakan pengingat di HP-nya.
 */
class KirimPengingat extends Command
{
    protected $signature = 'pengingat:kirim {--rinci : Tampilkan status VAPID dan akun berlangganan}';

    protected $description = 'Mengirim pengingat tugas kebun pagi, sore, dan buatan sendiri lewat web push';

    public function handle(LayananPengingat $layanan, PengirimPush $pengirim): int
    {
        $hasil = $layanan->kirimTerjadwal();
        $this->info("Pengingat pagi: {$hasil['pagi']} pengguna, sore: {$hasil['sore']} pengguna, buatan sendiri: {$hasil['pribadi']}.");

        if ($this->option('rinci')) {
            $this->line($pengirim->siap()
                ? 'Kunci VAPID: siap.'
                : 'Kunci VAPID: BELUM diatur (VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY di .env), tidak ada push yang bisa dikirim.');
            $perAkun = LanggananNotifikasi::where('subscribable_type', LanggananNotifikasi::JENIS_PENGGUNA)
                ->selectRaw('subscribable_id, count(*) as jumlah')->groupBy('subscribable_id')->pluck('jumlah', 'subscribable_id');
            if ($perAkun->isEmpty()) {
                $this->line('Belum ada akun yang menyalakan pengingat di HP (ketuk "Nyalakan pengingat" di Beranda lalu izinkan notifikasi).');
            }
            $nama = Pengguna::whereIn('id', $perAkun->keys())->pluck('username', 'id');
            foreach ($perAkun as $id => $jumlah) {
                $this->line("- {$nama[$id]}: {$jumlah} perangkat");
            }
        }

        return self::SUCCESS;
    }
}

<?php

namespace App\Console\Commands;

use App\Domain\Pengingat\LayananPengingat;
use Illuminate\Console\Command;

/** Pengingat pagi dan sore lewat web push; dijadwalkan setiap 15 menit di routes/console.php. */
class KirimPengingat extends Command
{
    protected $signature = 'pengingat:kirim';

    protected $description = 'Mengirim pengingat tugas kebun pagi dan sore lewat web push';

    public function handle(LayananPengingat $layanan): int
    {
        $hasil = $layanan->kirimTerjadwal();
        $this->info("Pengingat pagi: {$hasil['pagi']} pengguna, sore: {$hasil['sore']} pengguna.");

        return self::SUCCESS;
    }
}

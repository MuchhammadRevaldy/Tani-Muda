<?php

namespace App\Console\Commands;

use Database\Seeders\DataContohSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Samakan sandi akun data contoh dengan SANDI_AKUN_DEMO saat ini (dipanggil deploy/mulai.sh setiap
 * container menyala), supaya mengganti sandi demo cukup lewat variabel lalu deploy ulang. Akun yang
 * didaftarkan pengguna sendiri tidak tersentuh.
 */
class SelaraskanSandiDemo extends Command
{
    protected $signature = 'demo:sandi';

    protected $description = 'Samakan sandi akun data contoh dengan SANDI_AKUN_DEMO';

    public function handle(): int
    {
        $sandi = (string) config('services.akun_demo.sandi');
        if (mb_strlen($sandi) < 8) {
            $this->warn('SANDI_AKUN_DEMO kosong atau kurang dari 8 karakter; sandi akun demo tidak diubah.');

            return self::SUCCESS;
        }
        $id = array_column(DataContohSeeder::bacaBerkas('pengguna')['pengguna'], 'id');
        $jumlah = DB::table('pengguna')->whereIn('id', $id)->update(['sandi' => Hash::make($sandi)]);
        $this->info("Sandi {$jumlah} akun data contoh diselaraskan.");

        return self::SUCCESS;
    }
}

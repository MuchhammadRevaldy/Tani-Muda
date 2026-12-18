<?php

namespace App\Console\Commands;

use App\Support\TanggalRelatif;
use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Tambahkan baris data contoh yang belum ada (akun, profil pembeli, permintaan pemulihan) ke basis
 * data yang sudah berjalan, tanpa mengatur ulang data lain. Dipanggil deploy/vps/perbarui.sh setiap
 * pembaruan; baris yang sudah ada dan akun yang didaftarkan pengguna sendiri tidak disentuh. Hanya
 * berjalan bila data contoh memang pernah diisi (akun petani-arif ada).
 */
class LengkapiDataDemo extends Command
{
    protected $signature = 'demo:lengkapi';

    protected $description = 'Tambahkan data contoh baru yang belum ada tanpa mengatur ulang data demo';

    /** [kunci di pengguna.json, tabel, kolom kunci]. Urut kunci asing. */
    private const TABEL = [
        ['pengguna', 'pengguna', 'id'],
        ['profil_pembeli', 'profil_pembeli', 'pengguna_id'],
        ['permintaan_pemulihan', 'permintaan_pemulihan', 'id'],
    ];

    public function handle(): int
    {
        if (! DB::table('pengguna')->where('id', 'petani-arif')->exists()) {
            $this->line('Data contoh belum diisi; tidak ada yang dilengkapi.');

            return self::SUCCESS;
        }

        $sekarang = CarbonImmutable::now();
        $zona = (string) config('app.zona_waktu_tampilan', 'Asia/Jakarta');
        $data = TanggalRelatif::selesaikan(
            DataContohSeeder::bacaBerkas('pengguna'),
            $sekarang->setTimezone($zona)->toDateString(),
            $zona,
            $sekarang,
        );

        $hasil = DB::transaction(function () use ($data) {
            $hasil = [];
            foreach (self::TABEL as [$kunci, $tabel, $kolom]) {
                $baris = $data[$kunci] ?? [];
                $ada = DB::table($tabel)->whereIn($kolom, array_column($baris, $kolom))->pluck($kolom)->all();
                $baru = array_values(array_filter($baris, fn ($b) => ! in_array($b[$kolom], $ada, true)));
                if ($baru !== []) {
                    DB::table($tabel)->insert(array_map(DataContohSeeder::keBaris(...), $baru));
                }
                $hasil[$tabel] = count($baru);
            }

            // Alasan nonaktif akun contoh yang sudah ada sebelum kolom alasan dibuat.
            foreach ($data['pengguna'] ?? [] as $u) {
                if (($u['alasan_nonaktif'] ?? null) !== null) {
                    DB::table('pengguna')->where('id', $u['id'])->where('status_akun', 'dinonaktifkan_sementara')
                        ->whereNull('alasan_nonaktif')
                        ->update(DataContohSeeder::keBaris([
                            'alasan_nonaktif' => $u['alasan_nonaktif'],
                            'dinonaktifkan_pada' => $u['dinonaktifkan_pada'] ?? null,
                        ]));
                }
            }

            return $hasil;
        });

        foreach ($hasil as $tabel => $n) {
            $this->line("{$tabel}: {$n} baris baru.");
        }

        return self::SUCCESS;
    }
}

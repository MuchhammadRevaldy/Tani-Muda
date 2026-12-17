<?php

namespace App\Domain\Pengingat;

use App\Enums\StatusSiklus;
use App\Models\LanggananNotifikasi;
use App\Models\LogNotifikasi;
use App\Models\PengaturanPengingat;
use App\Models\Pengguna;
use App\Models\SiklusTanam;
use App\Models\Tugas;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;

/**
 * Pengingat harian lewat web push (P0-13, P1-05, P2-02). Dijalankan scheduler setiap 15 menit
 * (`pengingat:kirim`, routes/console.php). Waktu dihitung menurut zona waktu tiap pengguna:
 *
 * - pagi: sejak jam pagi siklus paling awal (bawaan 06.00) sampai sebelum 11.00;
 * - sore: 16.00 sampai sebelum 19.00, hanya bila salah satu siklus menyalakan pengingat sore.
 *
 * Setiap kiriman dicatat lebih dulu di `log_notifikasi` (unik per pengguna, jenis, tanggal) supaya
 * tidak terkirim ganda walau scheduler berjalan berkali-kali atau tumpang tindih.
 */
final class LayananPengingat
{
    private const BATAS_PAGI = '11:00';

    private const SORE_MULAI = '16:00';

    private const SORE_SELESAI = '19:00';

    private const BAWAAN_TIPE = ['sekali' => true, 'berulang' => true, 'ukur' => true];

    public function __construct(private readonly PengirimPush $pengirim) {}

    /** @return array{pagi: int, sore: int} jumlah pengguna yang dikirimi */
    public function kirimTerjadwal(?CarbonImmutable $sekarang = null): array
    {
        $sekarang ??= CarbonImmutable::now();
        $hasil = ['pagi' => 0, 'sore' => 0];
        if (! $this->pengirim->siap()) {
            return $hasil;
        }

        $pemilik = LanggananNotifikasi::where('subscribable_type', LanggananNotifikasi::JENIS_PENGGUNA)
            ->distinct()->pluck('subscribable_id');
        foreach (Pengguna::whereIn('id', $pemilik)->get() as $p) {
            $lokal = $sekarang->setTimezone($p->zona_waktu ?: 'Asia/Jakarta');
            $jam = $lokal->format('H:i');
            $hariIni = $lokal->toDateString();
            $data = $this->dataSiklus($p, $hariIni);
            if ($data === []) {
                continue;
            }

            $jamPagi = min(array_column($data, 'jam_pagi'));
            if ($jam >= $jamPagi && $jam < self::BATAS_PAGI) {
                $butir = $this->butirPagi($data, $hariIni);
                if ($butir !== [] && $this->kirimSekali($p, 'pengingat-pagi', $hariIni, IsiPengingat::pesan($butir, 'pagi'))) {
                    $hasil['pagi']++;
                }
            }

            if ($jam >= self::SORE_MULAI && $jam < self::SORE_SELESAI) {
                $butir = $this->butirSore($data, $hariIni);
                if ($butir !== [] && $this->kirimSekali($p, 'pengingat-sore', $hariIni, IsiPengingat::pesan($butir, 'sore'))) {
                    $hasil['sore']++;
                }
            }
        }

        return $hasil;
    }

    /**
     * Mode demo: kirim satu pengingat sekarang ke semua perangkat pengguna ini, tanpa menunggu jam
     * pagi dan tanpa dicatat. Tanpa tugas, isinya penjelasan contoh.
     *
     * @return array{terkirim: int, perangkat: int, siap: bool}
     */
    public function kirimContoh(Pengguna $p): array
    {
        $langganan = $this->langganan($p);
        $hariIni = CarbonImmutable::now()->setTimezone($p->zona_waktu ?: 'Asia/Jakarta')->toDateString();
        $butir = $this->butirPagi($this->dataSiklus($p, $hariIni), $hariIni);
        $pesan = $butir !== [] ? IsiPengingat::pesan($butir, 'pagi') : [
            'judul' => 'Contoh pengingat Tani Muda',
            'isi' => 'Setiap pagi, tugas kebun hari ini muncul di sini.',
            'url' => '/beranda',
            'tag' => 'pengingat-contoh',
        ];

        return [
            'terkirim' => $langganan->isEmpty() ? 0 : $this->pengirim->kirim($langganan, $pesan),
            'perangkat' => $langganan->count(),
            'siap' => $this->pengirim->siap(),
        ];
    }

    /** @param  array{judul: string, isi: string, url: string, tag: string}  $pesan */
    private function kirimSekali(Pengguna $p, string $jenis, string $hariIni, array $pesan): bool
    {
        try {
            LogNotifikasi::forceCreate(['pengguna_id' => $p->id, 'jenis' => $jenis, 'kunci' => $hariIni, 'dikirim_pada' => now()]);
        } catch (QueryException) {
            return false; // sudah tercatat: sudah dikirim hari ini
        }

        return $this->pengirim->kirim($this->langganan($p), $pesan) > 0;
    }

    /** @return Collection<int, LanggananNotifikasi> */
    private function langganan(Pengguna $p): Collection
    {
        return LanggananNotifikasi::where('subscribable_type', LanggananNotifikasi::JENIS_PENGGUNA)
            ->where('subscribable_id', $p->id)->get();
    }

    /**
     * Siklus aktif petani beserta pengaturan dan tugas yang belum selesai sampai hari ini.
     *
     * @return list<array{jam_pagi: string, sore: bool, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>
     */
    private function dataSiklus(Pengguna $p, string $hariIni): array
    {
        $siklus = SiklusTanam::where('petani_id', $p->id)->where('status', StatusSiklus::Aktif->value)->pluck('id');
        if ($siklus->isEmpty()) {
            return [];
        }
        $pengaturan = PengaturanPengingat::whereIn('siklus_id', $siklus)->get()->keyBy('siklus_id');
        $tugas = Tugas::whereIn('siklus_id', $siklus)->where('tanggal', '<=', $hariIni)->get()->groupBy('siklus_id');

        $hasil = [];
        foreach ($siklus as $id) {
            $atur = $pengaturan->get($id);
            $hasil[] = [
                'jam_pagi' => $atur->jam_pagi ?? '06:00',
                'sore' => (bool) ($atur->pengingat_sore ?? false),
                'tipe_aktif' => array_map('boolval', array_merge(self::BAWAAN_TIPE, (array) ($atur->tipe_aktif ?? []))),
                'tugas' => ($tugas->get($id) ?? collect())->map(fn (Tugas $t) => [
                    'id' => $t->id, 'resep_tugas_id' => $t->resep_tugas_id, 'judul' => $t->judul,
                    'tipe' => $t->tipe->value, 'tanggal' => $t->tanggal->toDateString(), 'status' => $t->status->value,
                ])->values()->all(),
            ];
        }

        return $hasil;
    }

    /**
     * @param  list<array{jam_pagi: string, sore: bool, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>  $data
     * @return list<array{tugas_id: string, judul: string, terlambat: bool}>
     */
    private function butirPagi(array $data, string $hariIni): array
    {
        $butir = [];
        foreach ($data as $s) {
            array_push($butir, ...IsiPengingat::tugasUntukNotifikasi($s['tugas'], $s['tipe_aktif'], $hariIni)['butir']);
        }

        return self::urut($butir);
    }

    /**
     * @param  list<array{jam_pagi: string, sore: bool, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>  $data
     * @return list<array{tugas_id: string, judul: string, terlambat: bool}>
     */
    private function butirSore(array $data, string $hariIni): array
    {
        $butir = [];
        foreach ($data as $s) {
            if (IsiPengingat::perluPengingatSore($s['tugas'], $s['tipe_aktif'], $s['sore'], $hariIni)) {
                array_push($butir, ...IsiPengingat::tugasUntukNotifikasi($s['tugas'], $s['tipe_aktif'], $hariIni)['butir']);
            }
        }

        return self::urut($butir);
    }

    /**
     * Terlambat lebih dulu saat menggabungkan beberapa siklus.
     *
     * @param  list<array{tugas_id: string, judul: string, terlambat: bool}>  $butir
     * @return list<array{tugas_id: string, judul: string, terlambat: bool}>
     */
    private static function urut(array $butir): array
    {
        usort($butir, fn ($a, $b) => (int) $b['terlambat'] <=> (int) $a['terlambat']);

        return $butir;
    }
}

<?php

namespace App\Domain\Pengingat;

use App\Enums\StatusSiklus;
use App\Models\LanggananNotifikasi;
use App\Models\LogNotifikasi;
use App\Models\PengaturanPengingat;
use App\Models\Pengguna;
use App\Models\PengingatPribadi;
use App\Models\SiklusTanam;
use App\Models\Tugas;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;

/**
 * Pengingat harian lewat web push (P0-13, P1-05, P2-02). Dijalankan scheduler setiap 15 menit
 * (`pengingat:kirim`, routes/console.php). Waktu dihitung menurut zona waktu tiap pengguna:
 *
 * - pagi: sejak jam pagi siklus paling awal (diatur petani, 04.00–11.00) selama 3 jam;
 * - sore: sejak jam sore paling awal dari siklus yang menyalakannya (12.00–21.00) selama 3 jam;
 * - pengingat buatan petani: pada harinya, sejak jamnya selama 1 jam.
 *
 * Setiap kiriman dicatat lebih dulu di `log_notifikasi` (unik per pengguna, jenis, tanggal) supaya
 * tidak terkirim ganda walau scheduler berjalan berkali-kali atau tumpang tindih.
 */
final class LayananPengingat
{
    /** Jendela kirim pengingat pagi dan sore setelah jamnya, supaya tetap terkirim walau scheduler sempat terlambat. */
    private const JENDELA_HARIAN = 180;

    private const BAWAAN_TIPE = ['sekali' => true, 'berulang' => true, 'ukur' => true];

    public function __construct(private readonly PengirimPush $pengirim) {}

    /** @return array{pagi: int, sore: int, pribadi: int} jumlah kiriman */
    public function kirimTerjadwal(?CarbonImmutable $sekarang = null): array
    {
        $sekarang ??= CarbonImmutable::now();
        $hasil = ['pagi' => 0, 'sore' => 0, 'pribadi' => 0];
        if (! $this->pengirim->siap()) {
            return $hasil;
        }

        $pemilik = LanggananNotifikasi::where('subscribable_type', LanggananNotifikasi::JENIS_PENGGUNA)
            ->distinct()->pluck('subscribable_id');
        foreach (Pengguna::whereIn('id', $pemilik)->get() as $p) {
            $lokal = $sekarang->setTimezone($p->zona_waktu ?: 'Asia/Jakarta');
            $jam = $lokal->format('H:i');
            $hariIni = $lokal->toDateString();
            $hasil['pribadi'] += $this->kirimPribadi($p, $jam, $hariIni);
            $data = $this->dataSiklus($p, $hariIni);
            if ($data === []) {
                continue;
            }

            $jamPagi = min(array_column($data, 'jam_pagi'));
            if (JadwalPengingat::dalamJendela($jam, $jamPagi, self::JENDELA_HARIAN)) {
                $butir = $this->butirPagi($data, $hariIni);
                if ($butir !== [] && $this->kirimSekali($p, 'pengingat-pagi', $hariIni, IsiPengingat::pesan($butir, 'pagi'))) {
                    $hasil['pagi']++;
                }
            }

            $jamSore = array_column(array_filter($data, fn ($s) => $s['sore']), 'jam_sore');
            if ($jamSore !== [] && JadwalPengingat::dalamJendela($jam, min($jamSore), self::JENDELA_HARIAN)) {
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

    /**
     * Pengingat buatan petani yang jatuh hari ini dan jamnya baru lewat (jendela 1 jam). Hanya untuk
     * siklus yang masih aktif; setiap kemunculan dicatat supaya tidak terkirim ganda.
     */
    private function kirimPribadi(Pengguna $p, string $jam, string $hariIni): int
    {
        $aktif = SiklusTanam::where('petani_id', $p->id)->where('status', StatusSiklus::Aktif->value)->pluck('id');
        $terkirim = 0;
        $daftar = PengingatPribadi::where('pengguna_id', $p->id)->where('aktif', true)
            ->where(fn ($q) => $q->whereNull('siklus_id')->orWhereIn('siklus_id', $aktif))->get();
        foreach ($daftar as $x) {
            if (! JadwalPengingat::jatuhPada($x->ulang->value, $x->tanggal->toDateString(), $hariIni)
                || ! JadwalPengingat::dalamJendela($jam, $x->jam)) {
                continue;
            }
            $pesan = [
                'judul' => $x->judul,
                'isi' => $x->catatan ?? 'Pengingat pukul '.str_replace(':', '.', $x->jam).'.',
                'url' => $x->siklus_id ? '/kebun/'.rawurlencode($x->siklus_id).'/pengingat' : '/beranda',
                'tag' => 'pengingat-pribadi-'.$x->id,
            ];
            if ($this->kirimSekali($p, 'pengingat-pribadi', "{$x->id}:{$hariIni}", $pesan)) {
                $terkirim++;
            }
        }

        return $terkirim;
    }

    /** @param  array{judul: string, isi: string, url: string, tag: string}  $pesan */
    private function kirimSekali(Pengguna $p, string $jenis, string $kunci, array $pesan): bool
    {
        try {
            LogNotifikasi::forceCreate(['pengguna_id' => $p->id, 'jenis' => $jenis, 'kunci' => $kunci, 'dikirim_pada' => now()]);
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
     * @return list<array{jam_pagi: string, sore: bool, jam_sore: string, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>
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
                'jam_sore' => $atur->jam_sore ?? '16:00',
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
     * @param  list<array{jam_pagi: string, sore: bool, jam_sore: string, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>  $data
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
     * @param  list<array{jam_pagi: string, sore: bool, jam_sore: string, tipe_aktif: array<string, bool>, tugas: list<array<string, mixed>>}>  $data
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

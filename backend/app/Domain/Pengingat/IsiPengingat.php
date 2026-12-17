<?php

namespace App\Domain\Pengingat;

use App\Domain\Hitung\Angka;

/**
 * Port PHP `frontend/src/lib/pengingat.ts` (P2-02): logika "tugas apa yang dikirim" terpisah dari
 * salurannya. Fungsi murni; masukan tugas berbentuk larik agar mudah diuji tanpa basis data.
 *
 * Bentuk satu tugas: `['id', 'resep_tugas_id', 'judul', 'tipe', 'tanggal' (Y-m-d), 'status']`.
 * `tipeAktif` = `['sekali' => bool, 'berulang' => bool, 'ukur' => bool]` dari pengaturan siklus.
 */
final class IsiPengingat
{
    /**
     * @param  list<array<string, mixed>>  $tugas
     * @param  array<string, bool>  $tipeAktif
     * @return array{tanpa_pengingat_pagi: bool, kirim: bool, butir: list<array{tugas_id: string, judul: string, terlambat: bool}>}
     */
    public static function tugasUntukNotifikasi(array $tugas, array $tipeAktif, string $hariIni): array
    {
        $tanpaPengingatPagi = ! in_array(true, array_map(fn ($v) => (bool) $v, $tipeAktif), true);
        $butir = $tanpaPengingatPagi ? [] : self::tugasPerluDiingat($tugas, $tipeAktif, $hariIni);

        return ['tanpa_pengingat_pagi' => $tanpaPengingatPagi, 'kirim' => $butir !== [], 'butir' => $butir];
    }

    /**
     * Pengingat sore (P1-05) hanya bila aktif dan masih ada tugas hari ini yang belum selesai.
     *
     * @param  list<array<string, mixed>>  $tugas
     * @param  array<string, bool>  $tipeAktif
     */
    public static function perluPengingatSore(array $tugas, array $tipeAktif, bool $soreAktif, string $hariIni): bool
    {
        return $soreAktif && self::tugasPerluDiingat($tugas, $tipeAktif, $hariIni) !== [];
    }

    /**
     * Terlambat lebih dulu, lalu hari ini, masing-masing urut tanggal; tugas berulang yang tertunggak
     * beberapa kali cukup disebut sekali.
     *
     * @param  list<array<string, mixed>>  $tugas
     * @param  array<string, bool>  $tipeAktif
     * @return list<array{tugas_id: string, judul: string, terlambat: bool}>
     */
    private static function tugasPerluDiingat(array $tugas, array $tipeAktif, string $hariIni): array
    {
        $calon = [];
        foreach ($tugas as $t) {
            if (! ($tipeAktif[(string) $t['tipe']] ?? false) || $t['status'] === 'selesai') {
                continue;
            }
            $selisih = Angka::selisihHari($hariIni, (string) $t['tanggal']);
            if ($selisih > 0) {
                continue; // besok atau nanti
            }
            $calon[] = ['t' => $t, 'terlambat' => $selisih < 0];
        }
        usort($calon, fn ($a, $b) => ((int) $b['terlambat'] <=> (int) $a['terlambat'])
            ?: strcmp((string) $a['t']['tanggal'], (string) $b['t']['tanggal']));

        $terlihat = [];
        $hasil = [];
        foreach ($calon as ['t' => $t, 'terlambat' => $terlambat]) {
            $pola = (string) $t['resep_tugas_id'];
            if (isset($terlihat[$pola])) {
                continue;
            }
            $terlihat[$pola] = true;
            $hasil[] = ['tugas_id' => (string) $t['id'], 'judul' => (string) $t['judul'], 'terlambat' => $terlambat];
        }

        return $hasil;
    }

    /**
     * Isi notifikasi push: judul, isi singkat, dan tujuan saat diketuk.
     *
     * @param  list<array{tugas_id: string, judul: string, terlambat: bool}>  $butir
     * @return array{judul: string, isi: string, url: string, tag: string}
     */
    public static function pesan(array $butir, string $jenis = 'pagi'): array
    {
        $terlambat = count(array_filter($butir, fn ($b) => $b['terlambat']));
        $judul = match (true) {
            $jenis === 'sore' => 'Masih ada tugas kebun hari ini',
            $terlambat > 0 => $terlambat === 1 ? '1 tugas kebun terlambat' : "{$terlambat} tugas kebun terlambat",
            default => 'Tugas kebun hari ini',
        };
        $nama = array_map(fn ($b) => $b['judul'], array_slice($butir, 0, 2));
        $sisa = count($butir) - count($nama);
        $isi = implode(', ', $nama).($sisa > 0 ? ", dan {$sisa} lainnya" : '').'.';
        $url = count($butir) === 1 ? '/tugas/'.$butir[0]['tugas_id'] : '/beranda';

        return ['judul' => $judul, 'isi' => $isi, 'url' => $url, 'tag' => "pengingat-{$jenis}"];
    }
}

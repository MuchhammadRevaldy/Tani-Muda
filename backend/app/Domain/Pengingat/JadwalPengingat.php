<?php

namespace App\Domain\Pengingat;

use App\Domain\Hitung\Angka;

/**
 * Aturan jam pengingat yang bisa diatur sendiri. Fungsi murni; versi TypeScript-nya di
 * frontend/src/lib/jadwal-pengingat.ts (kasus uji sama).
 */
final class JadwalPengingat
{
    public const PAGI_MIN = '04:00';

    public const PAGI_MAKS = '11:00';

    public const SORE_MIN = '12:00';

    public const SORE_MAKS = '21:00';

    /** Lama jendela kirim setelah jam yang diatur (scheduler berjalan tiap 15 menit). */
    public const JENDELA_MENIT = 60;

    public static function jamSah(mixed $jam): bool
    {
        return is_string($jam) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $jam) === 1;
    }

    public static function jamPagiSah(mixed $jam): bool
    {
        return self::jamSah($jam) && $jam >= self::PAGI_MIN && $jam <= self::PAGI_MAKS;
    }

    public static function jamSoreSah(mixed $jam): bool
    {
        return self::jamSah($jam) && $jam >= self::SORE_MIN && $jam <= self::SORE_MAKS;
    }

    /** "HH:MM" sekarang berada di [jam, jam + menit). */
    public static function dalamJendela(string $sekarang, string $jam, int $menit = self::JENDELA_MENIT): bool
    {
        $s = self::keMenit($sekarang);
        $j = self::keMenit($jam);

        return $s >= $j && $s < $j + $menit;
    }

    /**
     * Pengingat buatan sendiri jatuh pada tanggal ini: sekali = tanggalnya; harian = sejak tanggalnya;
     * mingguan = hari yang sama dalam seminggu, sejak tanggalnya.
     */
    public static function jatuhPada(string $ulang, string $tanggal, string $hariIni): bool
    {
        $selisih = Angka::selisihHari($tanggal, $hariIni);

        return match ($ulang) {
            'sekali' => $selisih === 0,
            'harian' => $selisih >= 0,
            'mingguan' => $selisih >= 0 && $selisih % 7 === 0,
            default => false,
        };
    }

    private static function keMenit(string $jam): int
    {
        [$h, $m] = array_map('intval', explode(':', $jam));

        return $h * 60 + $m;
    }
}

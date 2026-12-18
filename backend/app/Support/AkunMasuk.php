<?php

namespace App\Support;

/**
 * Aturan isian akun untuk masuk dengan username/email dan sandi, sama dengan
 * frontend/src/lib/akun-masuk.ts. Fungsi normalisasi mengembalikan null bila isian tidak sah.
 */
final class AkunMasuk
{
    public const PANJANG_SANDI_MIN = 8;

    public const PANJANG_SANDI_MAKS = 72;

    public static function username(mixed $masukan): ?string
    {
        if (! is_string($masukan)) {
            return null;
        }
        $u = mb_strtolower(trim($masukan));

        return preg_match('/^[a-z0-9][a-z0-9._-]{2,29}$/', $u) ? $u : null;
    }

    public static function email(mixed $masukan): ?string
    {
        if (! is_string($masukan)) {
            return null;
        }
        $e = mb_strtolower(trim($masukan));

        return mb_strlen($e) <= 191 && preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $e) ? $e : null;
    }

    public static function sandiSah(mixed $sandi): bool
    {
        return is_string($sandi)
            && mb_strlen($sandi) >= self::PANJANG_SANDI_MIN
            && mb_strlen($sandi) <= self::PANJANG_SANDI_MAKS;
    }
}

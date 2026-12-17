<?php

namespace App\Domain\Otp;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * OTP_DRIVER=log: kode ditulis ke log Laravel dan disimpan sementara untuk panel "Kode uji" di
 * demo lokal (GET /demo/kode-otp). Hanya boleh aktif saat APP_ENV=local (dicek AppServiceProvider).
 */
final class PengirimOtpLog implements PengirimOtp
{
    public function kirim(string $tujuan, string $kode, ?string $emailPenerima = null): void
    {
        Log::info("Kode OTP untuk {$tujuan}: {$kode}");
        Cache::put(self::kunciCache($tujuan), $kode, now()->addSeconds(LayananOtp::KEDALUWARSA_DETIK));
    }

    public static function kodeTerakhir(string $tujuan): ?string
    {
        $kode = Cache::get(self::kunciCache($tujuan));

        return is_string($kode) ? $kode : null;
    }

    public static function lupakan(string $tujuan): void
    {
        Cache::forget(self::kunciCache($tujuan));
    }

    private static function kunciCache(string $tujuan): string
    {
        return "otp-log:{$tujuan}";
    }
}

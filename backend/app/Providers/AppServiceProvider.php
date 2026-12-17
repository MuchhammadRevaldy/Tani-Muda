<?php

namespace App\Providers;

use App\Domain\AI\DriverOpenAI;
use App\Domain\AI\DriverTiruan;
use App\Domain\AI\PenyediaAI;
use App\Domain\Otp\PengirimOtp;
use App\Domain\Otp\PengirimOtpEmail;
use App\Domain\Otp\PengirimOtpLog;
use App\Domain\Pembayaran\PembayaranTiruan;
use App\Domain\Pembayaran\PenyediaPembayaran;
use App\Domain\Pengingat\PengirimPush;
use App\Domain\Pengingat\PengirimWebPush;
use App\Support\Waktu;
use DateTimeInterface;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\ServiceProvider;
use RuntimeException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Saluran web push pengingat (P2-02); tes menggantinya dengan pengirim tiruan.
        $this->app->bind(PengirimPush::class, PengirimWebPush::class);

        // Pengirim OTP (arsitektur-backend.md bagian 5). Driver log hanya boleh di lingkungan lokal:
        // kode tertulis di log dan terbaca lewat /demo/kode-otp. Driver email untuk produksi.
        $this->app->bind(PengirimOtp::class, function () {
            $driver = config('services.otp.driver');
            if ($driver === 'log') {
                if (! $this->app->environment('local', 'testing')) {
                    throw new RuntimeException('OTP_DRIVER=log hanya boleh dipakai saat APP_ENV=local.');
                }

                return new PengirimOtpLog;
            }
            if ($driver === 'email') {
                return new PengirimOtpEmail;
            }
            throw new RuntimeException("OTP_DRIVER tidak dikenal: {$driver}");
        });

        // Penyedia pembayaran (arsitektur-backend.md bagian 10): satu per permintaan, karena
        // PembayaranTiruan mencatat dana yang ditahan sebelum barisnya disimpan.
        $this->app->scoped(PenyediaPembayaran::class, function () {
            $driver = config('services.pembayaran.driver');

            return $driver === 'tiruan' ? new PembayaranTiruan
                : throw new RuntimeException("PEMBAYARAN_DRIVER tidak dikenal: {$driver}");
        });

        // Penyedia AI (PRD Tambahan F-00, F-04, F-05)
        $this->app->bind(PenyediaAI::class, function () {
            $driver = config('ai.driver', 'tiruan');
            if ($driver === 'openai' && ! empty(config('ai.api_key'))) {
                return new DriverOpenAI;
            }

            return new DriverTiruan;
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Setiap waktu di JSON berbentuk ISO 8601 UTC dengan milidetik dan `Z` (kontrak 1.5).
        Date::serializeUsing(fn (DateTimeInterface $waktu) => Waktu::iso($waktu));
    }
}

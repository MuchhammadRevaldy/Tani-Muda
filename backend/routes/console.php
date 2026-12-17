<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// [AG-59] Pengingat pagi dan sore lewat web push (P0-13, P1-05, P2-02). Di VPS dijalankan cron
// `* * * * * php artisan schedule:run`; lokal: `php artisan schedule:work`. Jendela waktu dihitung
// per zona waktu pengguna di LayananPengingat; log_notifikasi mencegah kiriman ganda.
Schedule::command('pengingat:kirim')->everyFifteenMinutes()->timezone('Asia/Jakarta')->withoutOverlapping();

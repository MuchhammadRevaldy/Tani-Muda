<?php

namespace App\Domain\Otp;

use App\Mail\KodeOtpMail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * OTP_DRIVER=email: kode dikirim ke email lewat mailer Laravel (mis. SMTP Gmail dengan App
 * Password, MAIL_* di .env). Kode ganti nomor HP dikirim ke email akun, karena tidak ada SMS.
 * Kode tidak pernah ditulis ke log.
 */
final class PengirimOtpEmail implements PengirimOtp
{
    public function kirim(string $tujuan, string $kode, ?string $emailPenerima = null): void
    {
        [$jenis, $email] = str_contains($tujuan, ':') ? explode(':', $tujuan, 2) : ['nomor', null];
        $penerima = $emailPenerima ?? $email;
        if ($penerima === null || $penerima === '') {
            Log::warning('Kode OTP tidak terkirim: tujuan tanpa alamat email.');

            return;
        }
        [$judul, $untuk] = match ($jenis) {
            'sandi' => ['Kode atur ulang sandi Tani Muda', 'membuat sandi baru'],
            'nomor' => ['Kode ganti nomor HP Tani Muda', 'mengganti nomor HP akunmu'],
            default => ['Kode masuk Tani Muda', 'masuk ke Tani Muda'],
        };
        Mail::to($penerima)->send(new KodeOtpMail($kode, $judul, $untuk, intdiv(LayananOtp::KEDALUWARSA_DETIK, 60)));
    }
}

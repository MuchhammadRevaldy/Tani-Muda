<?php

namespace App\Domain\Otp;

use App\Http\Galat\GalatApi;
use App\Mail\KodeOtpMail;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * OTP_DRIVER=email: kode dikirim ke email. Bila BREVO_API_KEY terisi, lewat API HTTPS Brevo (Railway
 * paket Trial/Hobby memblokir port SMTP); selain itu lewat mailer Laravel (MAIL_* di .env). Kode
 * ganti nomor HP dikirim ke email akun, karena tidak ada SMS. Kode tidak pernah ditulis ke log.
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
        $surat = new KodeOtpMail($kode, $judul, $untuk, intdiv(LayananOtp::KEDALUWARSA_DETIK, 60));
        try {
            $kunciBrevo = (string) config('services.brevo.key');
            if ($kunciBrevo !== '') {
                self::kirimLewatBrevo($kunciBrevo, $penerima, $surat);
            } else {
                Mail::to($penerima)->send($surat);
            }
        } catch (Throwable $e) {
            // Alasan teknis (mis. login SMTP ditolak) hanya ke log; kode OTP tidak ikut ditulis.
            Log::error('Email kode OTP gagal dikirim: '.$e->getMessage());
            throw new GalatApi('EMAIL_GAGAL_TERKIRIM');
        }
    }

    /** API transaksional Brevo (https://developers.brevo.com/reference/sendtransacemail). */
    private static function kirimLewatBrevo(string $kunci, string $penerima, KodeOtpMail $surat): void
    {
        $respons = Http::withHeaders(['api-key' => $kunci, 'accept' => 'application/json'])
            ->timeout(15)
            ->post('https://api.brevo.com/v3/smtp/email', [
                'sender' => [
                    'email' => (string) config('mail.from.address'),
                    'name' => (string) config('mail.from.name'),
                ],
                'to' => [['email' => $penerima]],
                'subject' => $surat->envelope()->subject,
                'htmlContent' => $surat->content()->htmlString,
            ]);
        if (! $respons->successful()) {
            throw new \RuntimeException("Brevo menolak ({$respons->status()}): ".mb_substr($respons->body(), 0, 300));
        }
    }
}

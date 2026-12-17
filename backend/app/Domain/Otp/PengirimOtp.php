<?php

namespace App\Domain\Otp;

/**
 * Pengirim kode OTP (arsitektur-backend.md bagian 5). `$tujuan`: "masuk:{email}", "sandi:{email}",
 * atau nomor HP; `$emailPenerima` mengganti alamat penerima bila tujuan bukan email.
 */
interface PengirimOtp
{
    public function kirim(string $tujuan, string $kode, ?string $emailPenerima = null): void;
}

<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Email berisi kode OTP 6 angka (masuk, atur ulang sandi, atau ganti nomor HP). */
final class KodeOtpMail extends Mailable
{
    public function __construct(
        public readonly string $kode,
        public readonly string $judul,
        public readonly string $untuk,
        public readonly int $menit,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "{$this->judul}: {$this->kode}");
    }

    public function content(): Content
    {
        $e = fn (string $s) => htmlspecialchars($s, ENT_QUOTES);

        return new Content(htmlString: '<div style="font-family:sans-serif;font-size:16px;line-height:1.5">'
            .'<p>Halo,</p>'
            ."<p>Kode untuk {$e($this->untuk)}:</p>"
            ."<p style=\"font-size:28px;font-weight:bold;letter-spacing:6px\">{$e($this->kode)}</p>"
            ."<p>Kode berlaku {$this->menit} menit. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku dari Tani Muda.</p>"
            .'<p>Bila kamu tidak meminta kode ini, abaikan email ini.</p>'
            .'<p>Tani Muda</p></div>');
    }
}

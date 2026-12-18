<?php

namespace App\Domain\Otp;

use App\Http\Galat\GalatApi;
use Illuminate\Support\Facades\DB;

/**
 * Kirim dan cocokkan kode OTP (arsitektur-backend.md bagian 5, aturan sama dengan
 * frontend/src/penyedia/otp/otp-tiruan.ts): 6 digit, hanya hash HMAC-SHA256 yang disimpan,
 * kedaluwarsa 5 menit, paling banyak 5 percobaan, paling banyak 5 kali per jam per tujuan, dan
 * jeda 60 detik sebelum kirim ulang selama kode terakhir belum dipakai.
 *
 * Tujuan: "masuk:{email}" (masuk dan daftar), "sandi:{email}" (atur ulang sandi), atau nomor HP
 * (ganti nomor). Kolom `kode_otp.nomor_hp` menyimpan tujuan ini.
 */
final class LayananOtp
{
    public const PANJANG = 6;

    public const KEDALUWARSA_DETIK = 300;

    public const JEDA_KIRIM_ULANG_DETIK = 60;

    public const MAKS_KIRIM_PER_JAM = 5;

    public const MAKS_PERCOBAAN = 5;

    public function __construct(private readonly PengirimOtp $pengirim) {}

    public static function kunciMasuk(string $email): string
    {
        return "masuk:{$email}";
    }

    public static function kunciSandi(string $email): string
    {
        return "sandi:{$email}";
    }

    /**
     * Kirim kode baru ke `$tujuan`. `$emailPenerima`: alamat email penerima bila tujuan bukan email
     * (ganti nomor HP saat OTP dikirim lewat email). `$pakaiYangAda`: bila kode terakhir belum
     * dipakai dan jeda kirim ulang belum lewat, kode itu dipakai lagi tanpa galat.
     *
     * @return array{kirim_ulang_dalam_detik: int, kedaluwarsa_dalam_detik: int}
     */
    public function kirim(string $tujuan, ?string $emailPenerima = null, bool $pakaiYangAda = false): array
    {
        $sekarang = now();
        $kiriman = DB::table('kode_otp')->where('nomor_hp', $tujuan)
            ->where('dibuat_pada', '>', $sekarang->copy()->subHour())
            ->orderBy('dibuat_pada')->get(['dibuat_pada', 'dipakai_pada', 'dibatalkan_pada']);
        $terakhir = $kiriman->last();
        if ($terakhir !== null && $terakhir->dipakai_pada === null && $terakhir->dibatalkan_pada === null) {
            $tunggu = self::JEDA_KIRIM_ULANG_DETIK - (int) $sekarang->diffInSeconds($terakhir->dibuat_pada, true);
            if ($tunggu > 0) {
                if ($pakaiYangAda) {
                    return ['kirim_ulang_dalam_detik' => $tunggu, 'kedaluwarsa_dalam_detik' => self::KEDALUWARSA_DETIK];
                }
                throw new GalatApi('TERLALU_SERING', cobaLagiDalam: $tunggu);
            }
        }
        if ($kiriman->count() >= self::MAKS_KIRIM_PER_JAM) {
            $tunggu = 3600 - (int) $sekarang->diffInSeconds($kiriman->first()->dibuat_pada, true);
            throw new GalatApi('TERLALU_SERING', cobaLagiDalam: max(1, $tunggu));
        }

        $kode = str_pad((string) random_int(0, 10 ** self::PANJANG - 1), self::PANJANG, '0', STR_PAD_LEFT);
        // Kode baru hanya tersimpan bila benar-benar terkirim: gagal kirim membatalkan semuanya,
        // termasuk transaksi pemanggil (mis. akun yang baru didaftarkan).
        DB::transaction(function () use ($tujuan, $kode, $sekarang, $emailPenerima) {
            // Kode lama untuk tujuan yang sama dibatalkan.
            DB::table('kode_otp')->where('nomor_hp', $tujuan)->whereNull('dipakai_pada')->whereNull('dibatalkan_pada')
                ->update(['dibatalkan_pada' => $sekarang]);
            DB::table('kode_otp')->insert([
                'nomor_hp' => $tujuan,
                'hash_kode' => self::hash($tujuan, $kode),
                'kedaluwarsa_pada' => $sekarang->copy()->addSeconds(self::KEDALUWARSA_DETIK),
                'dibuat_pada' => $sekarang,
            ]);
            $this->pengirim->kirim($tujuan, $kode, $emailPenerima);
        });

        return [
            'kirim_ulang_dalam_detik' => self::JEDA_KIRIM_ULANG_DETIK,
            'kedaluwarsa_dalam_detik' => self::KEDALUWARSA_DETIK,
        ];
    }

    /** Cocokkan kode; gagal → OTP_KEDALUWARSA, OTP_SALAH, atau OTP_TERKUNCI. */
    public function verifikasi(string $tujuan, string $kode): void
    {
        $hasil = DB::transaction(function () use ($tujuan, $kode) {
            $baris = DB::table('kode_otp')->where('nomor_hp', $tujuan)
                ->whereNull('dibatalkan_pada')->orderByDesc('nomor')->lockForUpdate()->first();
            if ($baris === null || $baris->dipakai_pada !== null) {
                return 'OTP_KEDALUWARSA';
            }
            if ($baris->percobaan >= self::MAKS_PERCOBAAN) {
                return 'OTP_TERKUNCI';
            }
            if (now()->greaterThanOrEqualTo($baris->kedaluwarsa_pada)) {
                return 'OTP_KEDALUWARSA';
            }
            $percobaan = $baris->percobaan + 1;
            if (! hash_equals($baris->hash_kode, self::hash($tujuan, $kode))) {
                DB::table('kode_otp')->where('nomor', $baris->nomor)->update(['percobaan' => $percobaan]);

                return $percobaan >= self::MAKS_PERCOBAAN ? 'OTP_TERKUNCI' : 'OTP_SALAH';
            }
            DB::table('kode_otp')->where('nomor', $baris->nomor)->update(['percobaan' => $percobaan, 'dipakai_pada' => now()]);

            return null;
        });
        if ($hasil !== null) {
            throw new GalatApi($hasil);
        }
        PengirimOtpLog::lupakan($tujuan);
    }

    public static function hash(string $tujuan, string $kode): string
    {
        return hash_hmac('sha256', "{$tujuan}:{$kode}", (string) config('app.key'));
    }
}

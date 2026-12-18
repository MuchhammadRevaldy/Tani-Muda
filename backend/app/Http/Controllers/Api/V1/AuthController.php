<?php

namespace App\Http\Controllers\Api\V1;

use App\Domain\Otp\LayananOtp;
use App\Http\Bentuk\BentukAkun;
use App\Http\Controllers\Controller;
use App\Http\Galat\GalatApi;
use App\Http\Respons;
use App\Models\Pengguna;
use App\Support\AkunMasuk;
use App\Support\Konfigurasi;
use App\Support\NomorHp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

/**
 * Masuk dengan username atau email dan sandi, lalu kode OTP lewat email (kontrak-api.md 3.1). Akun
 * uji data contoh (`akun_uji`) langsung masuk. Kode OTP hanya bisa menyelesaikan masuk yang
 * sandinya sudah benar: email tujuan dicatat di sesi sebagai "masuk tertunda" selama 10 menit.
 * Sesi cookie Sanctum untuk aplikasi web.
 */
class AuthController extends Controller
{
    private const KUNCI_TERTUNDA = 'masuk_tertunda';

    private const TERTUNDA_DETIK = 600;

    /** Paling banyak 5 sandi salah per identitas dalam 15 menit. */
    private const MAKS_GAGAL = 5;

    private const JENDELA_GAGAL_DETIK = 900;

    public function __construct(private readonly LayananOtp $otp) {}

    /** POST /auth/daftar */
    public function daftar(Request $request): JsonResponse
    {
        $username = AkunMasuk::username($request->input('username'));
        $email = AkunMasuk::email($request->input('email'));
        $nomorMentah = $request->input('nomor_hp');
        $nomorHp = is_string($nomorMentah) ? NomorHp::normalisasi($nomorMentah) : null;
        $sandi = $request->input('sandi');
        $salah = array_filter([
            'username' => $username === null ? 'USERNAME_TIDAK_VALID' : null,
            'email' => $email === null ? 'EMAIL_TIDAK_VALID' : null,
            'nomor_hp' => $nomorHp === null ? 'NOMOR_HP_TIDAK_VALID' : null,
            'sandi' => AkunMasuk::sandiSah($sandi) ? null : 'SANDI_TERLALU_PENDEK',
            'setuju_privasi' => $request->input('setuju_privasi') === true ? null : 'PRIVASI_WAJIB',
        ]);
        if ($salah !== []) {
            throw GalatApi::validasi($salah);
        }
        if (Pengguna::where('username', $username)->exists()) {
            throw new GalatApi('USERNAME_DIPAKAI');
        }
        if (Pengguna::where('email', $email)->exists()) {
            throw new GalatApi('EMAIL_DIPAKAI');
        }
        if (Pengguna::where('nomor_hp', $nomorHp)->exists()) {
            throw new GalatApi('NOMOR_SUDAH_DIPAKAI');
        }
        // Akun hanya tersimpan bila kode ke email benar-benar terkirim; gagal kirim membatalkan
        // pendaftaran, sehingga username, email, dan nomor yang sama bisa dipakai lagi.
        $tantangan = DB::transaction(function () use ($request, $username, $email, $sandi, $nomorHp) {
            Pengguna::forceCreate([
                'username' => $username,
                'email' => $email,
                'sandi' => Hash::make((string) $sandi),
                'nomor_hp' => $nomorHp,
                'setuju_privasi_pada' => now(),
                'versi_privasi' => self::versiPrivasi(),
            ]);

            return $this->tantangan($request, (string) $email);
        });

        return Respons::data($tantangan);
    }

    /** POST /auth/masuk */
    public function masuk(Request $request): JsonResponse
    {
        $identitasMentah = $request->input('identitas');
        $identitas = is_string($identitasMentah) ? mb_strtolower(trim($identitasMentah)) : '';
        $sandi = $request->input('sandi');
        $salah = array_filter([
            'identitas' => $identitas === '' ? 'VALIDASI' : null,
            'sandi' => is_string($sandi) && $sandi !== '' ? null : 'VALIDASI',
        ]);
        if ($salah !== []) {
            throw GalatApi::validasi($salah);
        }
        $kunciGagal = 'masuk-gagal:'.sha1($identitas);
        if (RateLimiter::tooManyAttempts($kunciGagal, self::MAKS_GAGAL)) {
            throw new GalatApi('TERLALU_SERING', cobaLagiDalam: max(1, RateLimiter::availableIn($kunciGagal)));
        }
        $pengguna = Pengguna::where(str_contains($identitas, '@') ? 'email' : 'username', $identitas)->first();
        if ($pengguna === null || $pengguna->sandi === null || ! Hash::check((string) $sandi, $pengguna->sandi)) {
            RateLimiter::hit($kunciGagal, self::JENDELA_GAGAL_DETIK);
            throw new GalatApi('SANDI_SALAH');
        }
        RateLimiter::clear($kunciGagal);

        if ($pengguna->akun_uji) {
            $request->session()->forget(self::KUNCI_TERTUNDA);
            self::masukkan($request, $pengguna);

            return Respons::data([
                'perlu_otp' => false,
                'akun' => BentukAkun::dari($pengguna),
                'pengguna_baru' => $pengguna->peran === null,
            ]);
        }

        return Respons::data([
            'perlu_otp' => true,
            'tantangan' => $this->tantangan($request, $pengguna->email, pakaiYangAda: true),
        ]);
    }

    /** POST /auth/otp/kirim: kirim ulang kode untuk masuk atau daftar yang sedang tertunda. */
    public function kirimUlang(Request $request): JsonResponse
    {
        $email = $this->emailTertunda($request);

        return Respons::data($this->tantangan($request, $email));
    }

    /** POST /auth/otp/verifikasi */
    public function verifikasi(Request $request): JsonResponse
    {
        $kode = $request->input('kode');
        if (! is_string($kode) || ! preg_match('/^\d{6}$/', $kode)) {
            throw GalatApi::validasi(['kode' => 'OTP_SALAH']);
        }
        $email = $this->emailTertunda($request);
        $this->otp->verifikasi(LayananOtp::kunciMasuk($email), $kode);

        $pengguna = Pengguna::where('email', $email)->firstOrFail();
        if ($pengguna->email_terverifikasi_pada === null) {
            $pengguna->forceFill(['email_terverifikasi_pada' => now()])->save();
        }
        $request->session()->forget(self::KUNCI_TERTUNDA);
        self::masukkan($request, $pengguna);

        return Respons::data([
            'akun' => BentukAkun::dari($pengguna),
            'pengguna_baru' => $pengguna->peran === null,
        ]);
    }

    /** POST /auth/sandi/lupa: jawaban sama walau email tidak terdaftar. */
    public function lupaSandi(Request $request): JsonResponse
    {
        $email = AkunMasuk::email($request->input('email'))
            ?? throw GalatApi::validasi(['email' => 'EMAIL_TIDAK_VALID']);
        $hasil = [
            'kirim_ulang_dalam_detik' => LayananOtp::JEDA_KIRIM_ULANG_DETIK,
            'kedaluwarsa_dalam_detik' => LayananOtp::KEDALUWARSA_DETIK,
        ];
        if (Pengguna::where('email', $email)->exists()) {
            $hasil = $this->otp->kirim(LayananOtp::kunciSandi($email));
        }

        return Respons::data(['email' => $email] + $hasil);
    }

    /** POST /auth/sandi/atur-ulang: sandi baru berlaku, semua sesi pengguna itu diakhiri. */
    public function aturUlangSandi(Request $request): Response
    {
        $email = AkunMasuk::email($request->input('email'))
            ?? throw GalatApi::validasi(['email' => 'EMAIL_TIDAK_VALID']);
        $kode = $request->input('kode');
        if (! is_string($kode) || ! preg_match('/^\d{6}$/', $kode)) {
            throw GalatApi::validasi(['kode' => 'OTP_SALAH']);
        }
        $sandi = $request->input('sandi_baru');
        if (! AkunMasuk::sandiSah($sandi)) {
            throw GalatApi::validasi(['sandi_baru' => 'SANDI_TERLALU_PENDEK']);
        }
        $pengguna = Pengguna::where('email', $email)->first() ?? throw new GalatApi('OTP_KEDALUWARSA');
        $this->otp->verifikasi(LayananOtp::kunciSandi($email), $kode);
        DB::transaction(function () use ($pengguna, $sandi) {
            $pengguna->forceFill(['sandi' => Hash::make((string) $sandi)])->save();
            DB::table('sessions')->where('user_id', $pengguna->id)->delete();
        });

        return response()->noContent();
    }

    /** POST /auth/keluar */
    public function keluar(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /** Buka sesi baru untuk pengguna ini (ID sesi diperbarui, mencegah session fixation). */
    public static function masukkan(Request $request, Pengguna $pengguna): void
    {
        Auth::guard('web')->login($pengguna);
        $request->session()->regenerate();
    }

    /**
     * Kirim kode masuk ke email dan catat masuk tertunda di sesi.
     *
     * @return array{email: string, kirim_ulang_dalam_detik: int, kedaluwarsa_dalam_detik: int}
     */
    private function tantangan(Request $request, string $email, bool $pakaiYangAda = false): array
    {
        $hasil = $this->otp->kirim(LayananOtp::kunciMasuk($email), pakaiYangAda: $pakaiYangAda);
        $request->session()->put(self::KUNCI_TERTUNDA, [
            'email' => $email,
            'sampai' => now()->addSeconds(self::TERTUNDA_DETIK)->getTimestamp(),
        ]);

        return ['email' => $email] + $hasil;
    }

    /** Email masuk tertunda yang cocok dengan masukan, atau galat OTP_KEDALUWARSA. */
    private function emailTertunda(Request $request): string
    {
        $email = AkunMasuk::email($request->input('email'))
            ?? throw GalatApi::validasi(['email' => 'EMAIL_TIDAK_VALID']);
        $tertunda = $request->session()->get(self::KUNCI_TERTUNDA);
        $cocok = is_array($tertunda)
            && ($tertunda['email'] ?? null) === $email
            && (int) ($tertunda['sampai'] ?? 0) > now()->getTimestamp();
        if (! $cocok) {
            throw new GalatApi('OTP_KEDALUWARSA');
        }

        return $email;
    }

    private static function versiPrivasi(): ?string
    {
        $nilai = Konfigurasi::semua()['versi_privasi'] ?? null;

        return is_string($nilai) ? $nilai : null;
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Console\Commands\AturUlangDemo;
use App\Domain\Otp\LayananOtp;
use App\Domain\Otp\PengirimOtpLog;
use App\Domain\Pengingat\LayananPengingat;
use App\Http\Bentuk\BentukAkun;
use App\Http\Controllers\Controller;
use App\Http\Respons;
use App\Models\Pengguna;
use App\Support\AkunMasuk;
use App\Support\NomorHp;
use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

/**
 * Endpoint demo lokal (kontrak-api.md 3.13, D-57): pemilih akun demo, panel kode uji, dan atur
 * ulang data untuk klien HTTP. Rutenya hanya didaftarkan saat APP_ENV=local (dan tes).
 */
class DemoController extends Controller
{
    /** GET /demo/pengguna */
    public function pengguna(): JsonResponse
    {
        $uji = DataContohSeeder::bacaBerkas('pengguna')['pengguna_uji'];
        $pengguna = Pengguna::whereIn('id', array_column($uji, 'pengguna_id'))->get()->keyBy('id');
        $hasil = [];
        foreach ($uji as $u) {
            $p = $pengguna->get($u['pengguna_id']);
            if ($p !== null) {
                $hasil[] = ['id' => $p->id, 'nama' => $p->nama ?? '', 'peran' => $p->peran->value ?? '', 'keterangan' => $u['keterangan']];
            }
        }

        return Respons::data($hasil);
    }

    /** POST /demo/masuk */
    public function masuk(Request $request): JsonResponse
    {
        $pengguna = Pengguna::findOrFail((string) $request->input('pengguna_id'));
        AuthController::masukkan($request, $pengguna);

        return Respons::data(BentukAkun::dari($pengguna));
    }

    /**
     * GET /demo/kode-otp?tujuan=: email (kode masuk atau daftar), "sandi:{email}" (atur ulang sandi),
     * atau nomor HP (ganti nomor).
     */
    public function kodeOtp(Request $request): JsonResponse
    {
        $tujuan = trim((string) $request->query('tujuan', (string) $request->query('nomor_hp')));
        if (str_starts_with($tujuan, 'sandi:')) {
            $email = AkunMasuk::email(substr($tujuan, 6));
            $kunci = $email === null ? null : LayananOtp::kunciSandi($email);
        } elseif (str_contains($tujuan, '@')) {
            $email = AkunMasuk::email($tujuan);
            $kunci = $email === null ? null : LayananOtp::kunciMasuk($email);
        } else {
            $kunci = NomorHp::normalisasi($tujuan);
        }

        return Respons::data(['kode' => $kunci === null ? null : PengirimOtpLog::kodeTerakhir($kunci)]);
    }

    /** POST /demo/atur-ulang: data contoh dengan waktu relatif saat ini (D-47); sesi diakhiri. */
    public function aturUlang(Request $request): Response
    {
        AturUlangDemo::jalankan(CarbonImmutable::now());
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /**
     * POST /demo/kirim-pengingat ([AG-59]): pengingat contoh sekarang ke semua perangkat akun yang
     * sedang masuk, supaya peraga tidak perlu menunggu jam pagi. Isinya tugas hari ini bila ada.
     */
    public function kirimPengingat(Request $request, LayananPengingat $layanan): JsonResponse
    {
        /** @var Pengguna $p */
        $p = $request->user();

        return Respons::data($layanan->kirimContoh($p));
    }
}

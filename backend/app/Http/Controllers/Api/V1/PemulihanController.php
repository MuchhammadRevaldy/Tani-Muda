<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\StatusAkun;
use App\Http\Controllers\Controller;
use App\Http\Galat\GalatApi;
use App\Http\Respons;
use App\Models\Pengguna;
use App\Models\PermintaanPemulihan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Pemulihan akun yang dinonaktifkan admin: pemilik akun mengajukan permintaan berisi pesan, admin
 * menyetujui (akun aktif lagi) atau menolak dengan catatan yang dibaca pemilik akun.
 */
class PemulihanController extends Controller
{
    public const PESAN_MIN = 10;

    public const PESAN_MAKS = 500;

    /** GET /akun/pemulihan: permintaan terakhir akun ini, atau null. */
    public function milikSaya(Request $request): JsonResponse
    {
        $p = self::pengguna($request);

        return Respons::data(PermintaanPemulihan::where('pengguna_id', $p->id)
            ->orderByDesc('dibuat_pada')->orderByDesc('id')->first()?->toArray());
    }

    /** POST /akun/pemulihan `{ pesan }`: hanya akun nonaktif, satu permintaan menunggu sekaligus. */
    public function ajukan(Request $request): JsonResponse
    {
        $p = self::pengguna($request);
        $pesan = trim((string) $request->input('pesan'));
        $panjang = mb_strlen($pesan);
        if ($panjang < self::PESAN_MIN || $panjang > self::PESAN_MAKS) {
            throw GalatApi::validasi(['pesan' => 'VALIDASI']);
        }

        $x = DB::transaction(function () use ($p, $pesan) {
            $akun = Pengguna::whereKey($p->id)->lockForUpdate()->firstOrFail();
            if ($akun->status_akun !== StatusAkun::DinonaktifkanSementara) {
                throw new GalatApi('STATUS_TIDAK_SESUAI');
            }
            if (PermintaanPemulihan::where('pengguna_id', $akun->id)->where('status', 'menunggu')->exists()) {
                throw new GalatApi('STATUS_TIDAK_SESUAI');
            }

            return PermintaanPemulihan::create(['pengguna_id' => $akun->id, 'pesan' => $pesan, 'status' => 'menunggu']);
        });

        return Respons::data($x->refresh()->toArray(), 201);
    }

    /** GET /admin/pemulihan: permintaan yang menunggu, terlama dulu, dengan data akunnya. */
    public function menunggu(): JsonResponse
    {
        return Respons::data(PermintaanPemulihan::with('pengguna')->where('status', 'menunggu')
            ->orderBy('dibuat_pada')->orderBy('id')->get()
            ->map(fn (PermintaanPemulihan $x) => self::bentukAdmin($x))->values()->all());
    }

    /** POST /admin/pemulihan/{id}/putuskan `{ keputusan: disetujui|ditolak, catatan? }`; catatan wajib bila ditolak. */
    public function putuskan(Request $request, string $id): JsonResponse
    {
        $keputusan = $request->input('keputusan');
        if (! in_array($keputusan, ['disetujui', 'ditolak'], true)) {
            throw GalatApi::validasi(['keputusan' => 'VALIDASI']);
        }
        $catatan = trim((string) $request->input('catatan'));
        if ($keputusan === 'ditolak' && $catatan === '') {
            throw GalatApi::validasi(['catatan' => 'VALIDASI']);
        }
        if (mb_strlen($catatan) > 300) {
            throw GalatApi::validasi(['catatan' => 'VALIDASI']);
        }

        $x = DB::transaction(function () use ($id, $keputusan, $catatan) {
            $x = PermintaanPemulihan::whereKey($id)->lockForUpdate()->first() ?? throw new GalatApi('TIDAK_DITEMUKAN');
            if ($x->status !== 'menunggu') {
                throw new GalatApi('STATUS_TIDAK_SESUAI');
            }
            $x->forceFill([
                'status' => $keputusan,
                'catatan_admin' => $catatan === '' ? null : $catatan,
                'diproses_pada' => now(),
            ])->save();
            if ($keputusan === 'disetujui') {
                Pengguna::whereKey($x->pengguna_id)->lockForUpdate()->firstOrFail()->forceFill([
                    'status_akun' => StatusAkun::Aktif,
                    'alasan_nonaktif' => null,
                    'dinonaktifkan_pada' => null,
                ])->save();
            }

            return $x;
        });

        return Respons::data(self::bentukAdmin($x->refresh()->load('pengguna')));
    }

    /** @return array<string, mixed> `PemulihanUntukAdmin` */
    private static function bentukAdmin(PermintaanPemulihan $x): array
    {
        $u = $x->pengguna;

        return $x->withoutRelations()->toArray() + [
            'nama' => $u?->nama,
            'username' => $u?->username,
            'peran' => $u?->peran?->value,
            'status_akun' => $u?->status_akun->value,
            'alasan_nonaktif' => $u?->alasan_nonaktif,
        ];
    }

    private static function pengguna(Request $request): Pengguna
    {
        $p = $request->user();
        if (! $p instanceof Pengguna) {
            throw new GalatApi('BELUM_MASUK');
        }

        return $p;
    }
}

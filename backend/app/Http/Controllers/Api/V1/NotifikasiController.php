<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Galat\GalatApi;
use App\Models\LanggananNotifikasi;
use App\Models\Pengguna;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Langganan web push perangkat (kontrak 2.12 `LanggananPush`, tabel 3.x T6.07, [AG-59]). */
class NotifikasiController extends Controller
{
    /** POST /notifikasi/langganan: `{ endpoint, keys: { p256dh, auth } }` → 204. */
    public function simpanLangganan(Request $request): Response
    {
        /** @var Pengguna $p */
        $p = $request->user();
        $endpoint = $request->input('endpoint');
        $p256dh = $request->input('keys.p256dh');
        $auth = $request->input('keys.auth');

        $salah = [];
        if (! is_string($endpoint) || strlen($endpoint) > 500 || ! str_starts_with($endpoint, 'https://')) {
            $salah['endpoint'] = 'VALIDASI';
        }
        if (! is_string($p256dh) || $p256dh === '' || strlen($p256dh) > 255) {
            $salah['keys.p256dh'] = 'VALIDASI';
        }
        if (! is_string($auth) || $auth === '' || strlen($auth) > 255) {
            $salah['keys.auth'] = 'VALIDASI';
        }
        if ($salah !== []) {
            throw GalatApi::validasi($salah);
        }

        // Satu perangkat = satu endpoint. Bila perangkat itu kini dipakai akun lain, langganannya pindah.
        LanggananNotifikasi::updateOrCreate(['endpoint' => $endpoint], [
            'subscribable_type' => LanggananNotifikasi::JENIS_PENGGUNA,
            'subscribable_id' => $p->id,
            'public_key' => $p256dh,
            'auth_token' => $auth,
            'content_encoding' => 'aes128gcm',
        ]);

        return response()->noContent();
    }

    /** DELETE /notifikasi/langganan: `{ endpoint }` → 204, juga bila tidak ada. */
    public function hapusLangganan(Request $request): Response
    {
        /** @var Pengguna $p */
        $p = $request->user();
        $endpoint = $request->input('endpoint');
        if (! is_string($endpoint) || $endpoint === '') {
            throw GalatApi::validasi(['endpoint' => 'VALIDASI']);
        }
        LanggananNotifikasi::where('endpoint', $endpoint)
            ->where('subscribable_type', LanggananNotifikasi::JENIS_PENGGUNA)
            ->where('subscribable_id', $p->id)->delete();

        return response()->noContent();
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Domain\Pengingat\JadwalPengingat;
use App\Enums\UlangPengingat;
use App\Http\Controllers\Controller;
use App\Http\Galat\GalatApi;
use App\Http\Respons;
use App\Models\Pengguna;
use App\Models\PengingatPribadi;
use App\Models\SiklusTanam;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Pengingat buatan petani per siklus (kontrak 2.7 `PengingatPribadi`): judul, catatan, jam, dan
 * pengulangan sekali/harian/mingguan. Dikirim lewat web push oleh LayananPengingat.
 */
class PengingatPribadiController extends Controller
{
    private const BATAS_PER_SIKLUS = 20;

    /** GET /siklus/{id}/pengingat-pribadi: urut jam, lalu dibuat. */
    public function daftar(Request $request, string $id): JsonResponse
    {
        $s = $this->siklus($this->pengguna($request), $id);

        return Respons::data(PengingatPribadi::where('siklus_id', $s->id)
            ->orderBy('jam')->orderBy('dibuat_pada')->orderBy('id')->get()->map(self::bentuk(...))->all());
    }

    /** POST /siklus/{id}/pengingat-pribadi: `{ judul, catatan?, jam, ulang, tanggal }`. */
    public function buat(Request $request, string $id): JsonResponse
    {
        $p = $this->pengguna($request);
        $s = $this->siklus($p, $id);
        $m = self::validasi($request->all(), true);
        if (PengingatPribadi::where('siklus_id', $s->id)->count() >= self::BATAS_PER_SIKLUS) {
            throw GalatApi::validasi(['judul' => 'VALIDASI']); // paling banyak 20 per siklus
        }
        $x = PengingatPribadi::forceCreate($m + ['pengguna_id' => $p->id, 'siklus_id' => $s->id, 'aktif' => true]);

        return Respons::data(self::bentuk($x->refresh()), 201);
    }

    /** PATCH /pengingat-pribadi/{id}: sebagian dari `{ judul, catatan, jam, ulang, tanggal, aktif }`. */
    public function ubah(Request $request, string $id): JsonResponse
    {
        $x = $this->milik($this->pengguna($request), $id);
        $m = self::validasi($request->all(), false);
        if ($request->has('aktif')) {
            if (! is_bool($request->input('aktif'))) {
                throw GalatApi::validasi(['aktif' => 'VALIDASI']);
            }
            $m['aktif'] = $request->boolean('aktif');
        }
        $x->forceFill($m)->save();

        return Respons::data(self::bentuk($x->refresh()));
    }

    /** DELETE /pengingat-pribadi/{id} → 204. */
    public function hapus(Request $request, string $id): Response
    {
        $this->milik($this->pengguna($request), $id)->delete();

        return response()->noContent();
    }

    /**
     * @param  array<string, mixed>  $m
     * @return array<string, mixed> kolom yang diisi
     */
    private static function validasi(array $m, bool $wajib): array
    {
        $hasil = [];
        $salah = [];
        if ($wajib || array_key_exists('judul', $m)) {
            $judul = is_string($m['judul'] ?? null) ? trim($m['judul']) : '';
            if ($judul === '' || mb_strlen($judul) > 80) {
                $salah['judul'] = 'VALIDASI';
            } else {
                $hasil['judul'] = $judul;
            }
        }
        if (array_key_exists('catatan', $m)) {
            $catatan = $m['catatan'] === null ? '' : (is_string($m['catatan']) ? trim($m['catatan']) : null);
            if ($catatan === null || mb_strlen($catatan) > 200) {
                $salah['catatan'] = 'VALIDASI';
            } else {
                $hasil['catatan'] = $catatan === '' ? null : $catatan;
            }
        }
        if ($wajib || array_key_exists('jam', $m)) {
            if (JadwalPengingat::jamSah($m['jam'] ?? null)) {
                $hasil['jam'] = $m['jam'];
            } else {
                $salah['jam'] = 'VALIDASI';
            }
        }
        if ($wajib || array_key_exists('ulang', $m)) {
            $ulang = is_string($m['ulang'] ?? null) ? UlangPengingat::tryFrom($m['ulang']) : null;
            if ($ulang === null) {
                $salah['ulang'] = 'VALIDASI';
            } else {
                $hasil['ulang'] = $ulang;
            }
        }
        if ($wajib || array_key_exists('tanggal', $m)) {
            if (KebunController::tanggalSah($m['tanggal'] ?? null)) {
                $hasil['tanggal'] = $m['tanggal'];
            } else {
                $salah['tanggal'] = 'VALIDASI';
            }
        }
        if ($salah !== []) {
            throw GalatApi::validasi($salah);
        }

        return $hasil;
    }

    /** @return array<string, mixed> */
    private static function bentuk(PengingatPribadi $x): array
    {
        return [
            'id' => $x->id,
            'siklus_id' => $x->siklus_id,
            'judul' => $x->judul,
            'catatan' => $x->catatan,
            'jam' => $x->jam,
            'ulang' => $x->ulang->value,
            'tanggal' => $x->tanggal->toDateString(),
            'aktif' => $x->aktif,
        ];
    }

    private function pengguna(Request $request): Pengguna
    {
        /** @var Pengguna */
        return $request->user();
    }

    private function siklus(Pengguna $p, string $id): SiklusTanam
    {
        return SiklusTanam::where('id', $id)->where('petani_id', $p->id)->first() ?? throw new GalatApi('TIDAK_DITEMUKAN');
    }

    private function milik(Pengguna $p, string $id): PengingatPribadi
    {
        return PengingatPribadi::where('id', $id)->where('pengguna_id', $p->id)->first() ?? throw new GalatApi('TIDAK_DITEMUKAN');
    }
}

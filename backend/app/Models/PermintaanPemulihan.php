<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Tabel `permintaan_pemulihan`: pemilik akun yang dinonaktifkan meminta admin mengaktifkannya lagi.
 *
 * @property string $id
 * @property string $pengguna_id
 * @property string $pesan
 * @property string $status menunggu | disetujui | ditolak
 * @property string|null $catatan_admin
 * @property Carbon|null $diproses_pada
 * @property Carbon $dibuat_pada
 * @property Carbon|null $diperbarui_pada
 */
class PermintaanPemulihan extends Model
{
    protected $table = 'permintaan_pemulihan';

    protected function casts(): array
    {
        return [
            'diproses_pada' => 'datetime',
        ];
    }

    /** @return BelongsTo<Pengguna, $this> */
    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(Pengguna::class, 'pengguna_id');
    }
}

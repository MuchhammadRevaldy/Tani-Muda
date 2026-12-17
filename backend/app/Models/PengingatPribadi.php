<?php

namespace App\Models;

use App\Enums\UlangPengingat;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Tabel `pengingat_pribadi` (kontrak-api.md bagian 2): pengingat yang dibuat petani sendiri,
 * misalnya "Beli pupuk" pukul 14.00, sekali, setiap hari, atau setiap minggu.
 *
 * @property string $id
 * @property string $pengguna_id
 * @property string|null $siklus_id
 * @property string $judul
 * @property string|null $catatan
 * @property string $jam
 * @property UlangPengingat $ulang
 * @property Carbon $tanggal
 * @property bool $aktif
 * @property Carbon $dibuat_pada
 * @property Carbon|null $diperbarui_pada
 */
class PengingatPribadi extends Model
{
    protected $table = 'pengingat_pribadi';

    protected function casts(): array
    {
        return [
            'ulang' => UlangPengingat::class,
            'tanggal' => 'date:Y-m-d',
            'aktif' => 'boolean',
        ];
    }

    /** @return BelongsTo<SiklusTanam, $this> */
    public function siklus(): BelongsTo
    {
        return $this->belongsTo(SiklusTanam::class, 'siklus_id');
    }
}

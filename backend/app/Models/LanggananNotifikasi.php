<?php

namespace App\Models;

use Illuminate\Support\Carbon;

/**
 * Langganan web push satu perangkat (kontrak 2.12 `LanggananPush`), tabel `langganan_notifikasi`.
 * Kolomnya mengikuti tabel paket web push (`subscribable_*`, `public_key`, `auth_token`), jadi
 * berkunci angka dan berkolom waktu bawaan Laravel, bukan `dibuat_pada`.
 *
 * @property int $id
 * @property string $subscribable_type
 * @property string $subscribable_id
 * @property string $endpoint
 * @property string|null $public_key
 * @property string|null $auth_token
 * @property string|null $content_encoding
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class LanggananNotifikasi extends Model
{
    public const CREATED_AT = 'created_at';

    public const UPDATED_AT = 'updated_at';

    /** Nilai `subscribable_type` untuk langganan milik pengguna. */
    public const JENIS_PENGGUNA = 'pengguna';

    protected $table = 'langganan_notifikasi';

    public $incrementing = true;

    protected $keyType = 'int';

    protected $guarded = ['id'];

    protected $hidden = ['public_key', 'auth_token'];
}

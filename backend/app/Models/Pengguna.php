<?php

namespace App\Models;

use App\Casts\FotoBerkas;
use App\Enums\Peran;
use App\Enums\StatusAkun;
use App\Models\Concerns\IdString;
use App\Support\Waktu;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\HasApiTokens;

/**
 * Tabel `pengguna` (kontrak-api.md 2.1). Masuk dengan username atau email dan sandi, lalu kode OTP
 * lewat email; akun uji data contoh tanpa OTP. Sesi cookie Sanctum untuk web, token untuk aplikasi
 * React Native kelak (D-21).
 *
 * @property string $id
 * @property string|null $username
 * @property string|null $email
 * @property Carbon|null $email_terverifikasi_pada
 * @property string|null $sandi hash bcrypt, tidak pernah ikut respons
 * @property bool $akun_uji
 * @property string $nomor_hp
 * @property string|null $nama
 * @property Peran|null $peran
 * @property string|null $wilayah_id
 * @property string|null $foto_profil
 * @property StatusAkun $status_akun
 * @property string|null $alasan_nonaktif
 * @property Carbon|null $dinonaktifkan_pada
 * @property string $zona_waktu
 * @property bool $terdaftar_kelompok_tani
 * @property Carbon|null $setuju_privasi_pada
 * @property string|null $versi_privasi
 * @property Carbon $dibuat_pada
 * @property Carbon|null $diperbarui_pada
 */
class Pengguna extends Authenticatable
{
    use HasApiTokens, IdString, Notifiable;

    public const CREATED_AT = 'dibuat_pada';

    public const UPDATED_AT = 'diperbarui_pada';

    protected $table = 'pengguna';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $guarded = ['id', 'dibuat_pada', 'diperbarui_pada'];

    /** Hash sandi dan penanda akun uji tidak pernah ikut respons. */
    protected $hidden = ['diperbarui_pada', 'sandi', 'akun_uji'];

    /** Sesi "ingat saya" tidak dipakai. */
    protected $rememberTokenName = '';

    protected function casts(): array
    {
        return [
            'foto_profil' => FotoBerkas::class,
            'peran' => Peran::class,
            'status_akun' => StatusAkun::class,
            'dinonaktifkan_pada' => 'datetime',
            'terdaftar_kelompok_tani' => 'boolean',
            'email_terverifikasi_pada' => 'datetime',
            'akun_uji' => 'boolean',
            'setuju_privasi_pada' => 'datetime',
            'setuju_ai_pada' => 'datetime',
            'tampil_di_peta' => 'boolean',
            'lokasi_kira_lintang' => 'float',
            'lokasi_kira_bujur' => 'float',
            'lokasi_diperbarui_pada' => 'datetime',
        ];
    }

    protected function serializeDate(DateTimeInterface $date): string
    {
        return Waktu::iso($date);
    }

    public function getAuthPassword(): string
    {
        return '';
    }

    /** @return BelongsTo<Wilayah, $this> */
    public function wilayah(): BelongsTo
    {
        return $this->belongsTo(Wilayah::class, 'wilayah_id');
    }

    /** @return HasOne<ProfilPembeli, $this> */
    public function profilPembeli(): HasOne
    {
        return $this->hasOne(ProfilPembeli::class, 'pengguna_id');
    }

    /** @return HasMany<Lahan, $this> */
    public function lahan(): HasMany
    {
        return $this->hasMany(Lahan::class, 'petani_id');
    }

    /** @return HasMany<SiklusTanam, $this> */
    public function siklus(): HasMany
    {
        return $this->hasMany(SiklusTanam::class, 'petani_id');
    }

    /** Pesanan yang dipasang pembeli ini. @return HasMany<Pesanan, $this> */
    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class, 'pembeli_id');
    }

    /** Alokasi pesanan yang diambil petani ini. @return HasMany<AlokasiPesanan, $this> */
    public function alokasi(): HasMany
    {
        return $this->hasMany(AlokasiPesanan::class, 'petani_id');
    }

    /** Catatan admin tentang petani ini (D-03). @return HasMany<CatatanPetani, $this> */
    public function catatan(): HasMany
    {
        return $this->hasMany(CatatanPetani::class, 'petani_id');
    }

    /** @return HasMany<ProgresModul, $this> */
    public function progresModul(): HasMany
    {
        return $this->hasMany(ProgresModul::class, 'pengguna_id');
    }

    /** @return HasMany<PermintaanResep, $this> */
    public function permintaanResep(): HasMany
    {
        return $this->hasMany(PermintaanResep::class, 'pengguna_id');
    }

    /** @return HasMany<Stok, $this> */
    public function stok(): HasMany
    {
        return $this->hasMany(Stok::class, 'petani_id');
    }
}

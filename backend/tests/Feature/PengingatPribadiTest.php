<?php

use App\Domain\Pengingat\LayananPengingat;
use App\Domain\Pengingat\PengirimPush;
use App\Models\LanggananNotifikasi;
use App\Models\PengingatPribadi;
use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Support\Facades\DB;

/*
 * Pengingat yang diatur sendiri: jam pagi/sore bebas dan pengingat buatan petani per siklus,
 * termasuk pengirimannya lewat web push (pengirim tiruan, tanpa jaringan).
 */

final class PengirimPushPribadiUji implements PengirimPush
{
    /** @var list<array<string, string>> */
    public array $pesan = [];

    public function siap(): bool
    {
        return true;
    }

    public function kirim(iterable $langganan, array $pesan): int
    {
        $this->pesan[] = $pesan;

        return 1;
    }
}

const SIKLUS_PRIBADI_UJI = 'siklus-arif-sawi';

beforeEach(function () {
    DataContohSeeder::isi(CarbonImmutable::now());
    $this->pengirim = new PengirimPushPribadiUji;
    app()->instance(PengirimPush::class, $this->pengirim);
    $this->postJson('/api/v1/demo/masuk', ['pengguna_id' => 'petani-arif'])->assertOk();
});

it('jam pagi bisa diketik bebas 04:00–11:00, jam sore 12:00–21:00', function () {
    $isi = ['pengingat_sore' => true, 'tipe_aktif' => ['sekali' => true, 'berulang' => true, 'ukur' => true]];
    $jalur = '/api/v1/siklus/'.SIKLUS_PRIBADI_UJI.'/pengingat';

    $this->putJson($jalur, ['jam_pagi' => '04:45', 'jam_sore' => '17:30'] + $isi)->assertOk()
        ->assertJsonPath('data.jam_pagi', '04:45')->assertJsonPath('data.jam_sore', '17:30');
    // Tanpa jam_sore: jam sore lama tetap.
    $this->putJson($jalur, ['jam_pagi' => '10:15'] + $isi)->assertOk()->assertJsonPath('data.jam_sore', '17:30');
    $this->putJson($jalur, ['jam_pagi' => '11:30'] + $isi)->assertStatus(422);
    $this->putJson($jalur, ['jam_pagi' => '06:00', 'jam_sore' => '22:00'] + $isi)->assertStatus(422)
        ->assertJsonStructure(['galat' => ['rincian' => ['jam_sore']]]);
});

it('membuat, mengubah, menonaktifkan, dan menghapus pengingat buatan sendiri', function () {
    $dibuat = $this->postJson('/api/v1/siklus/'.SIKLUS_PRIBADI_UJI.'/pengingat-pribadi', [
        'judul' => '  Beli pupuk  ', 'catatan' => 'Urea 5 kg di toko tani', 'jam' => '14:00', 'ulang' => 'mingguan', 'tanggal' => '2026-12-19',
    ])->assertCreated()->assertJsonPath('data.judul', 'Beli pupuk')->assertJsonPath('data.aktif', true)
        ->assertJsonMissingPath('data.pengguna_id');
    $id = $dibuat->json('data.id');

    $this->getJson('/api/v1/siklus/'.SIKLUS_PRIBADI_UJI.'/pengingat-pribadi')->assertOk()
        ->assertJsonPath('data.0.id', $id)->assertJsonPath('data.0.ulang', 'mingguan');
    $this->patchJson("/api/v1/pengingat-pribadi/{$id}", ['aktif' => false, 'jam' => '15:30', 'catatan' => null])->assertOk()
        ->assertJsonPath('data.aktif', false)->assertJsonPath('data.jam', '15:30')->assertJsonPath('data.catatan', null);
    $this->deleteJson("/api/v1/pengingat-pribadi/{$id}")->assertNoContent();
    expect(PengingatPribadi::count())->toBe(0);
});

it('menolak isian yang tidak sah', function () {
    $this->postJson('/api/v1/siklus/'.SIKLUS_PRIBADI_UJI.'/pengingat-pribadi', [
        'judul' => '', 'jam' => '25:00', 'ulang' => 'bulanan', 'tanggal' => '2026-02-30',
    ])->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['judul', 'jam', 'ulang', 'tanggal']]]);
});

it('pengingat dan siklus petani lain tidak bisa disentuh', function () {
    $x = PengingatPribadi::forceCreate(['pengguna_id' => 'petani-arif', 'siklus_id' => SIKLUS_PRIBADI_UJI, 'judul' => 'Milik Arif',
        'jam' => '08:00', 'ulang' => 'harian', 'tanggal' => '2026-12-01', 'aktif' => true]);
    app('auth')->forgetGuards();
    $this->postJson('/api/v1/demo/masuk', ['pengguna_id' => 'petani-sari'])->assertOk();

    $this->patchJson("/api/v1/pengingat-pribadi/{$x->id}", ['aktif' => false])->assertNotFound();
    $this->getJson('/api/v1/siklus/'.SIKLUS_PRIBADI_UJI.'/pengingat-pribadi')->assertNotFound();
});

it('scheduler mengirim pengingat buatan sendiri pada harinya, sekali saja', function () {
    LanggananNotifikasi::forceCreate(['subscribable_type' => LanggananNotifikasi::JENIS_PENGGUNA, 'subscribable_id' => 'petani-arif',
        'endpoint' => 'https://push.contoh.test/pribadi', 'public_key' => 'k', 'auth_token' => 'a']);
    $siang = CarbonImmutable::now('Asia/Jakarta')->setTime(14, 10);
    PengingatPribadi::forceCreate(['pengguna_id' => 'petani-arif', 'siklus_id' => SIKLUS_PRIBADI_UJI, 'judul' => 'Beli pupuk',
        'jam' => '14:00', 'ulang' => 'sekali', 'tanggal' => $siang->toDateString(), 'aktif' => true]);
    PengingatPribadi::forceCreate(['pengguna_id' => 'petani-arif', 'siklus_id' => SIKLUS_PRIBADI_UJI, 'judul' => 'Dimatikan',
        'jam' => '14:00', 'ulang' => 'harian', 'tanggal' => $siang->toDateString(), 'aktif' => false]);
    $layanan = app(LayananPengingat::class);

    $pertama = $layanan->kirimTerjadwal($siang);
    $kedua = $layanan->kirimTerjadwal($siang->addMinutes(15));
    $besok = $layanan->kirimTerjadwal($siang->addDay());

    $pribadi = array_values(array_filter($this->pengirim->pesan, fn ($p) => str_starts_with($p['tag'], 'pengingat-pribadi-')));
    expect($pertama['pribadi'])->toBe(1)
        ->and($kedua['pribadi'])->toBe(0)
        ->and($besok['pribadi'])->toBe(0)
        ->and($pribadi)->toHaveCount(1)
        ->and($pribadi[0]['judul'])->toBe('Beli pupuk')
        ->and($pribadi[0]['url'])->toBe('/kebun/'.SIKLUS_PRIBADI_UJI.'/pengingat');
});

it('pengingat pagi mengikuti jam yang diatur sendiri', function () {
    LanggananNotifikasi::forceCreate(['subscribable_type' => LanggananNotifikasi::JENIS_PENGGUNA, 'subscribable_id' => 'petani-arif',
        'endpoint' => 'https://push.contoh.test/pagi', 'public_key' => 'k', 'auth_token' => 'a']);
    DB::table('pengaturan_pengingat')->whereIn('siklus_id', DB::table('siklus_tanam')->where('petani_id', 'petani-arif')->pluck('id'))
        ->update(['jam_pagi' => '09:30']);
    $layanan = app(LayananPengingat::class);
    $hari = CarbonImmutable::now('Asia/Jakarta');

    expect($layanan->kirimTerjadwal($hari->setTime(6, 30))['pagi'])->toBe(0)
        ->and($layanan->kirimTerjadwal($hari->setTime(9, 45))['pagi'])->toBe(1);
});

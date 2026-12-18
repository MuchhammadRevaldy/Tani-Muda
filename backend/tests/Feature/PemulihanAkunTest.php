<?php

use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

/* Akun dinonaktifkan dengan alasan, permintaan pemulihan ke admin, dan ringkasan permintaan resep. */

beforeEach(function () {
    DataContohSeeder::isi(CarbonImmutable::now());
});

function masukSebagaiPemulihan(string $id): void
{
    test()->postJson('/api/v1/demo/masuk', ['pengguna_id' => $id])->assertOk();
    app('auth')->forgetGuards();
}

it('akun nonaktif melihat alasannya dan permintaan pemulihan contoh yang menunggu', function () {
    masukSebagaiPemulihan('petani-budi');
    $akun = $this->getJson('/api/v1/akun')->assertOk()->json('data.pengguna');
    expect($akun['status_akun'])->toBe('dinonaktifkan_sementara')
        ->and($akun['alasan_nonaktif'])->toBeString()->not->toBe('');
    $this->getJson('/api/v1/akun/pemulihan')->assertOk()->assertJsonPath('data.status', 'menunggu');
    // Satu permintaan menunggu sekaligus.
    $this->postJson('/api/v1/akun/pemulihan', ['pesan' => 'Mohon aktifkan kembali akun saya.'])
        ->assertStatus(409)->assertJsonPath('galat.kode', 'STATUS_TIDAK_SESUAI');
});

it('admin menolak dengan catatan, petani mengajukan lagi, admin menyetujui dan akun aktif kembali', function () {
    masukSebagaiPemulihan('admin-tani');
    $daftar = $this->getJson('/api/v1/admin/pemulihan')->assertOk()->json('data');
    expect($daftar)->toHaveCount(1)
        ->and($daftar[0]['pengguna_id'])->toBe('petani-budi')
        ->and($daftar[0]['nama'])->toBe('Budi Santoso')
        ->and($daftar[0]['alasan_nonaktif'])->not->toBeNull();
    $id = $daftar[0]['id'];

    $this->postJson("/api/v1/admin/pemulihan/{$id}/putuskan", ['keputusan' => 'ditolak'])
        ->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['catatan']]]);
    $this->postJson("/api/v1/admin/pemulihan/{$id}/putuskan", ['keputusan' => 'ditolak', 'catatan' => 'Lengkapi jadwal panen dulu.'])
        ->assertOk()->assertJsonPath('data.status', 'ditolak');
    $this->postJson("/api/v1/admin/pemulihan/{$id}/putuskan", ['keputusan' => 'disetujui'])
        ->assertStatus(409);

    masukSebagaiPemulihan('petani-budi');
    $this->getJson('/api/v1/akun/pemulihan')->assertOk()
        ->assertJsonPath('data.status', 'ditolak')->assertJsonPath('data.catatan_admin', 'Lengkapi jadwal panen dulu.');
    $this->postJson('/api/v1/akun/pemulihan', ['pesan' => 'pendek'])->assertStatus(422);
    $baru = $this->postJson('/api/v1/akun/pemulihan', ['pesan' => 'Jadwal panen sudah saya lengkapi di aplikasi.'])
        ->assertCreated()->assertJsonPath('data.status', 'menunggu')->json('data.id');

    masukSebagaiPemulihan('admin-tani');
    $this->getJson('/api/v1/admin/petani/petani-budi')->assertOk()->assertJsonPath('data.pemulihan.id', $baru);
    $this->postJson("/api/v1/admin/pemulihan/{$baru}/putuskan", ['keputusan' => 'disetujui'])->assertOk();
    $budi = DB::table('pengguna')->where('id', 'petani-budi')->first();
    expect($budi->status_akun)->toBe('aktif')->and($budi->alasan_nonaktif)->toBeNull();

    // Akun aktif tidak bisa mengajukan pemulihan.
    masukSebagaiPemulihan('petani-budi');
    $this->postJson('/api/v1/akun/pemulihan', ['pesan' => 'Mohon aktifkan kembali akun saya.'])->assertStatus(409);
});

it('mengaktifkan langsung dari halaman petani menyelesaikan permintaan yang menunggu', function () {
    masukSebagaiPemulihan('admin-tani');
    $this->postJson('/api/v1/admin/petani/petani-budi/status', ['status_akun' => 'aktif'])->assertOk();
    $this->getJson('/api/v1/admin/pemulihan')->assertOk()->assertJsonCount(0, 'data');
});

it('hanya admin yang memproses pemulihan', function () {
    masukSebagaiPemulihan('petani-arif');
    $this->getJson('/api/v1/admin/pemulihan')->assertStatus(403);
    $this->postJson('/api/v1/admin/pemulihan/pemulihan-1/putuskan', ['keputusan' => 'disetujui'])->assertStatus(403);
});

it('ringkasan permintaan resep untuk admin dan mentor, tidak untuk petani', function () {
    foreach (['admin-tani', 'mentor-rahmat'] as $id) {
        masukSebagaiPemulihan($id);
        $data = $this->getJson('/api/v1/mentor/permintaan-resep')->assertOk()->json('data');
        expect($data)->not->toBeEmpty()
            ->and(array_keys($data[0]))->toEqualCanonicalizing(['komoditas_id', 'metode_id', 'kecamatan', 'jumlah'])
            ->and(array_sum(array_column($data, 'jumlah')))->toBe(DB::table('permintaan_resep')->count());
    }
    masukSebagaiPemulihan('petani-arif');
    $this->getJson('/api/v1/mentor/permintaan-resep')->assertStatus(403);
});

it('demo:lengkapi menambah data contoh yang hilang tanpa menggandakan', function () {
    DB::table('profil_pembeli')->where('pengguna_id', 'pembeli-tono')->delete();
    DB::table('pengguna')->where('id', 'pembeli-tono')->delete();
    DB::table('pengguna')->where('id', 'petani-budi')->update(['alasan_nonaktif' => null]);

    Artisan::call('demo:lengkapi');
    Artisan::call('demo:lengkapi');

    expect(DB::table('pengguna')->where('id', 'pembeli-tono')->count())->toBe(1)
        ->and(DB::table('profil_pembeli')->where('pengguna_id', 'pembeli-tono')->value('status_verifikasi'))->toBe('menunggu')
        ->and(DB::table('pengguna')->where('id', 'petani-budi')->value('alasan_nonaktif'))->not->toBeNull();
});

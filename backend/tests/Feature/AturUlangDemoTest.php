<?php

use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/* Perintah demo:atur-ulang (D-47, D-57). */

it('mengembalikan data contoh dengan waktu relatif saat ini; perubahan demo dan sesi hilang', function () {
    DataContohSeeder::isi(CarbonImmutable::parse('2026-10-01 01:00:00', 'UTC'));
    DB::table('pengguna')->where('id', 'petani-arif')->update(['nama' => 'Diubah saat demo']);
    DB::table('sessions')->insert(['id' => 'sesi-uji', 'user_id' => 'petani-arif', 'payload' => '', 'last_activity' => 0]);
    DB::table('kunci_idempoten')->insert(['pengguna_id' => 'pembeli-imas', 'kunci' => 'k', 'endpoint' => 'e']);

    $this->travelTo(CarbonImmutable::parse('2026-10-15 03:00:00', 'UTC'));
    $this->artisan('demo:atur-ulang')->expectsOutput('Data demo sudah dikembalikan.')->assertSuccessful();

    expect(DB::table('pengguna')->where('id', 'petani-arif')->value('nama'))->toBe('Arif Setiawan')
        ->and(DB::table('sessions')->count())->toBe(0)
        ->and(DB::table('kunci_idempoten')->count())->toBe(0)
        ->and(DB::table('pengiriman')->where('id', 'kiriman-imas-arif-3')->value('dikirim_pada'))->toBe('2026-10-15 02:00:00')
        ->and(DB::table('pengguna')->count())->toBe(count(DataContohSeeder::bacaBerkas('pengguna')['pengguna']));
});

it('ditolak di luar lingkungan lokal', function () {
    app()->detectEnvironment(fn () => 'production');
    $this->artisan('demo:atur-ulang')->assertFailed();
});

it('menghapus pengguna yang mendaftar setelah seeder dan mengosongkan batas laju OTP ([AG-11])', function () {
    DataContohSeeder::isi(CarbonImmutable::now());
    $this->withHeaders(['Origin' => 'http://localhost:5173', 'Referer' => 'http://localhost:5173/']);
    $daftar = ['username' => 'rina.tani', 'email' => 'rina@contoh.id', 'nomor_hp' => '0857 0000 1001', 'sandi' => 'rahasia-123', 'setuju_privasi' => true];
    $this->postJson('/api/v1/auth/daftar', $daftar)->assertOk();
    $kode = Cache::get('otp-log:masuk:rina@contoh.id');
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'rina@contoh.id', 'kode' => $kode])->assertOk();
    $this->putJson('/api/v1/akun/peran', ['peran' => 'petani', 'nama' => 'Rina', 'wilayah_id' => '33.10.16.2013'])->assertOk();
    foreach (range(1, 30) as $i) {
        $this->postJson('/api/v1/auth/sandi/lupa', ['email' => "uji{$i}@contoh.id"]);
    }
    $this->postJson('/api/v1/auth/sandi/lupa', ['email' => 'rina@contoh.id'])->assertStatus(429);

    $this->artisan('demo:atur-ulang')->assertSuccessful();

    expect(DB::table('pengguna')->where('nomor_hp', '+6285700001001')->exists())->toBeFalse()
        ->and(DB::table('kode_otp')->count())->toBe(0);
    // Akun yang sama bisa langsung didaftarkan lagi: throttle per IP kosong.
    $this->postJson('/api/v1/auth/daftar', $daftar)->assertOk();
});

it('akun data contoh memakai sandi demo; hanya pengguna uji yang bertanda akun uji', function () {
    config(['services.akun_demo.sandi' => 'sandi-lomba-2026']);
    DataContohSeeder::isi(CarbonImmutable::now());
    $uji = array_column(DataContohSeeder::bacaBerkas('pengguna')['pengguna_uji'], 'pengguna_id');
    expect(DB::table('pengguna')->where('akun_uji', true)->pluck('id')->sort()->values()->all())->toBe(collect($uji)->sort()->values()->all())
        ->and(Hash::check('sandi-lomba-2026', (string) DB::table('pengguna')->where('id', 'pembeli-kafe')->value('sandi')))->toBeTrue();
});

it('demo:sandi menyamakan sandi akun data contoh dengan SANDI_AKUN_DEMO tanpa menyentuh akun lain', function () {
    DataContohSeeder::isi(CarbonImmutable::now());
    DB::table('pengguna')->insert(['id' => 'pengguna-sendiri', 'username' => 'sendiri', 'email' => 'sendiri@contoh.id', 'nomor_hp' => '+6285700000099', 'sandi' => Hash::make('sandi-sendiri-1')]);
    config(['services.akun_demo.sandi' => 'sandi-baru-juri']);
    $this->artisan('demo:sandi')->assertSuccessful();
    expect(Hash::check('sandi-baru-juri', (string) DB::table('pengguna')->where('id', 'petani-arif')->value('sandi')))->toBeTrue()
        ->and(Hash::check('sandi-sendiri-1', (string) DB::table('pengguna')->where('id', 'pengguna-sendiri')->value('sandi')))->toBeTrue();
    config(['services.akun_demo.sandi' => 'pendek']);
    $this->artisan('demo:sandi')->assertSuccessful();
    expect(Hash::check('sandi-baru-juri', (string) DB::table('pengguna')->where('id', 'petani-arif')->value('sandi')))->toBeTrue();
});

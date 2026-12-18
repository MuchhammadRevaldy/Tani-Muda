<?php

use App\Domain\Otp\LayananOtp;
use App\Domain\Otp\PengirimOtp;
use App\Domain\Otp\PengirimOtpLog;
use App\Mail\KodeOtpMail;
use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

/*
 * Masuk dengan sandi lalu OTP email, daftar, lupa sandi, akun, dan endpoint demo lokal (T5.09,
 * kontrak 3.1 dan 3.13). Perilaku umum
 * juga diuji rangkaian kontrak frontend terhadap backend.
 */

beforeEach(function () {
    DataContohSeeder::isi(CarbonImmutable::now());
});

/** Masuk lewat endpoint demo; guard dilupakan karena aplikasi tes dipakai ulang antarpermintaan. */
function masukDemo(string $penggunaId): void
{
    test()->postJson('/api/v1/demo/masuk', ['pengguna_id' => $penggunaId])->assertOk();
    app('auth')->forgetGuards();
}

/** Daftar akun baru (kode OTP ke email); mengembalikan kode dari driver log. */
function daftarAkun(string $username = 'siti.tani', string $nomor = '085700000009'): string
{
    test()->postJson('/api/v1/auth/daftar', [
        'username' => $username,
        'email' => "{$username}@contoh.id",
        'nomor_hp' => $nomor,
        'sandi' => 'rahasia-123',
        'setuju_privasi' => true,
    ])->assertOk();

    return (string) PengirimOtpLog::kodeTerakhir(LayananOtp::kunciMasuk("{$username}@contoh.id"));
}

/** Daftar, pastikan email, lalu keluar: akun biasa (bukan akun uji) siap masuk lagi. */
function akunBiasaKeluar(string $username = 'siti.tani'): void
{
    $kode = daftarAkun($username);
    test()->postJson('/api/v1/auth/otp/verifikasi', ['email' => "{$username}@contoh.id", 'kode' => $kode])->assertOk();
    test()->postJson('/api/v1/auth/keluar')->assertNoContent();
    app('auth')->forgetGuards();
}

it('masuk: akun uji langsung masuk dengan username atau email; sandi salah ditolak; sandi tidak pernah di respons', function () {
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'petani-arif', 'sandi' => 'salah-sekali'])
        ->assertStatus(401)->assertJsonPath('galat.kode', 'SANDI_SALAH');
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'tidak-ada', 'sandi' => 'tanimuda123'])
        ->assertStatus(401)->assertJsonPath('galat.kode', 'SANDI_SALAH');
    $this->postJson('/api/v1/auth/masuk', ['identitas' => '', 'sandi' => ''])
        ->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['identitas', 'sandi']]]);

    $r = $this->postJson('/api/v1/auth/masuk', ['identitas' => ' Petani-Arif ', 'sandi' => 'tanimuda123'])->assertOk();
    expect($r->json('data.perlu_otp'))->toBeFalse()
        ->and($r->json('data.akun.pengguna'))->toMatchArray([
            'id' => 'petani-arif', 'username' => 'petani-arif', 'email' => 'petani-arif@contoh.tanimuda.id', 'peran' => 'petani',
        ])
        ->and($r->json('data.akun.pengguna'))->not->toHaveKeys(['sandi', 'akun_uji', 'diperbarui_pada'])
        ->and(DB::table('pengguna')->where('id', 'petani-arif')->value('sandi'))->toStartWith('$2y$');

    $this->getJson('/api/v1/akun')->assertOk()->assertJsonPath('data.pengguna.id', 'petani-arif');
    $this->postJson('/api/v1/auth/keluar')->assertNoContent();
    $this->app['auth']->forgetGuards();
    $this->getJson('/api/v1/akun')->assertStatus(401)->assertJsonPath('galat.kode', 'BELUM_MASUK');
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'petani-arif@contoh.tanimuda.id', 'sandi' => 'tanimuda123'])
        ->assertOk()->assertJsonPath('data.perlu_otp', false);
});

it('masuk: 5 sandi salah menahan percobaan berikutnya selama 15 menit', function () {
    foreach (range(1, 5) as $i) {
        $this->postJson('/api/v1/auth/masuk', ['identitas' => 'petani-dewi', 'sandi' => "salah-{$i}-xx"])->assertStatus(401);
    }
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'petani-dewi', 'sandi' => 'tanimuda123'])
        ->assertStatus(429)->assertJsonPath('galat.kode', 'TERLALU_SERING');
    $this->travel(16)->minutes();
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'petani-dewi', 'sandi' => 'tanimuda123'])->assertOk();
});

it('daftar: isian divalidasi, duplikat ditolak, kode ke email hanya hash yang disimpan', function () {
    $this->postJson('/api/v1/auth/daftar', ['username' => 'a', 'email' => 'x', 'nomor_hp' => '021', 'sandi' => 'pendek', 'setuju_privasi' => false])
        ->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['username', 'email', 'nomor_hp', 'sandi', 'setuju_privasi']]])
        ->assertJsonPath('galat.rincian.setuju_privasi.0', 'Centang persetujuan kebijakan privasi dulu');
    $sah = ['username' => 'siti.tani', 'email' => 'siti.tani@contoh.id', 'nomor_hp' => '085700000009', 'sandi' => 'rahasia-123', 'setuju_privasi' => true];
    $this->postJson('/api/v1/auth/daftar', ['username' => 'petani-arif'] + $sah)->assertStatus(409)->assertJsonPath('galat.kode', 'USERNAME_DIPAKAI');
    $this->postJson('/api/v1/auth/daftar', ['email' => 'PETANI-ARIF@contoh.tanimuda.id'] + $sah)->assertStatus(409)->assertJsonPath('galat.kode', 'EMAIL_DIPAKAI');
    $this->postJson('/api/v1/auth/daftar', ['nomor_hp' => '081200000001'] + $sah)->assertStatus(409)->assertJsonPath('galat.kode', 'NOMOR_SUDAH_DIPAKAI');

    $r = $this->postJson('/api/v1/auth/daftar', $sah)->assertOk();
    expect($r->json('data'))->toBe(['email' => 'siti.tani@contoh.id', 'kirim_ulang_dalam_detik' => 60, 'kedaluwarsa_dalam_detik' => 300]);
    $kode = PengirimOtpLog::kodeTerakhir(LayananOtp::kunciMasuk('siti.tani@contoh.id'));
    expect($kode)->toMatch('/^\d{6}$/')
        ->and($r->getContent())->not->toContain($kode)
        ->and(DB::table('kode_otp')->latest('nomor')->value('hash_kode'))->not->toBe($kode)->toHaveLength(64)
        ->and(DB::table('pengguna')->where('username', 'siti.tani')->value('sandi'))->not->toBe('rahasia-123');

    $salah = $kode === '000000' ? '111111' : '000000';
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $salah])->assertStatus(422)->assertJsonPath('galat.kode', 'OTP_SALAH');
    $r = $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $kode])->assertOk();
    expect($r->json('data.pengguna_baru'))->toBeTrue()
        ->and($r->json('data.akun.pengguna'))->toMatchArray(['peran' => null, 'versi_privasi' => 'draf-2026-10', 'username' => 'siti.tani'])
        ->and($r->json('data.akun.pengguna.email_terverifikasi_pada'))->not->toBeNull();
});

it('akun biasa: OTP hanya setelah sandi benar; kode terkunci setelah 5 salah dan kedaluwarsa setelah 5 menit', function () {
    akunBiasaKeluar();
    // Kode tidak bisa dipakai tanpa masuk tertunda (sesi diganti saat keluar).
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => '123456'])->assertJsonPath('galat.kode', 'OTP_KEDALUWARSA');
    $this->postJson('/api/v1/auth/otp/kirim', ['email' => 'siti.tani@contoh.id'])->assertJsonPath('galat.kode', 'OTP_KEDALUWARSA');

    $r = $this->postJson('/api/v1/auth/masuk', ['identitas' => 'siti.tani', 'sandi' => 'rahasia-123'])->assertOk();
    expect($r->json('data'))->toMatchArray(['perlu_otp' => true])->and($r->json('data.tantangan.email'))->toBe('siti.tani@contoh.id');
    $this->getJson('/api/v1/akun')->assertStatus(401);
    $kode = (string) PengirimOtpLog::kodeTerakhir(LayananOtp::kunciMasuk('siti.tani@contoh.id'));
    $salah = $kode === '000000' ? '111111' : '000000';
    foreach (range(1, 4) as $i) {
        $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $salah])->assertJsonPath('galat.kode', 'OTP_SALAH');
    }
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $salah])->assertStatus(423);
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $kode])->assertStatus(423);

    $this->travel(2)->minutes();
    $this->postJson('/api/v1/auth/otp/kirim', ['email' => 'siti.tani@contoh.id'])->assertOk();
    $kode = (string) PengirimOtpLog::kodeTerakhir(LayananOtp::kunciMasuk('siti.tani@contoh.id'));
    $this->travel(301)->seconds();
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $kode])->assertJsonPath('galat.kode', 'OTP_KEDALUWARSA');
});

it('lupa sandi: jawaban sama untuk email tak terdaftar; kode terpisah dari kode masuk; sandi baru berlaku', function () {
    akunBiasaKeluar();
    $this->postJson('/api/v1/auth/sandi/lupa', ['email' => 'tidak.ada@contoh.id'])->assertOk()
        ->assertJsonPath('data', ['email' => 'tidak.ada@contoh.id', 'kirim_ulang_dalam_detik' => 60, 'kedaluwarsa_dalam_detik' => 300]);
    $this->postJson('/api/v1/auth/sandi/lupa', ['email' => 'siti.tani@contoh.id'])->assertOk();
    $kode = (string) PengirimOtpLog::kodeTerakhir(LayananOtp::kunciSandi('siti.tani@contoh.id'));
    expect($kode)->toMatch('/^\d{6}$/');

    $this->postJson('/api/v1/auth/sandi/atur-ulang', ['email' => 'siti.tani@contoh.id', 'kode' => $kode, 'sandi_baru' => 'pendek'])
        ->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['sandi_baru']]]);
    $this->postJson('/api/v1/auth/sandi/atur-ulang', ['email' => 'siti.tani@contoh.id', 'kode' => $kode, 'sandi_baru' => 'sandi-baru-99'])->assertNoContent();
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'siti.tani', 'sandi' => 'rahasia-123'])->assertStatus(401);
    $this->postJson('/api/v1/auth/masuk', ['identitas' => 'siti.tani@contoh.id', 'sandi' => 'sandi-baru-99'])->assertOk()->assertJsonPath('data.perlu_otp', true);
});

it('driver email: kode dikirim ke email penerima, judul menyebut jenis kode', function () {
    config(['services.otp.driver' => 'email']);
    $this->app->forgetInstance(PengirimOtp::class);
    Mail::fake();
    daftarAkun('budi.tani', '085700000011');
    $this->postJson('/api/v1/auth/sandi/lupa', ['email' => 'budi.tani@contoh.id'])->assertOk();
    Mail::assertSent(KodeOtpMail::class, fn (KodeOtpMail $m) => $m->hasTo('budi.tani@contoh.id') && $m->judul === 'Kode masuk Tani Muda');
    Mail::assertSent(KodeOtpMail::class, fn (KodeOtpMail $m) => $m->judul === 'Kode atur ulang sandi Tani Muda' && preg_match('/^\d{6}$/', $m->kode) === 1);
    Mail::assertSentCount(2);
    expect(PengirimOtpLog::kodeTerakhir(LayananOtp::kunciMasuk('budi.tani@contoh.id')))->toBeNull();
});

it('pilih peran: sekali saja; petani wajib desa yang tersedia di pilot (D-56); admin tidak bisa dipilih', function () {
    $kode = daftarAkun();
    $this->postJson('/api/v1/auth/otp/verifikasi', ['email' => 'siti.tani@contoh.id', 'kode' => $kode])->assertOk();

    $this->putJson('/api/v1/akun/peran', ['peran' => 'admin', 'nama' => 'X'])->assertStatus(422)->assertJsonStructure(['galat' => ['rincian' => ['peran']]]);
    $this->putJson('/api/v1/akun/peran', ['peran' => 'petani', 'nama' => 'Tani'])
        ->assertStatus(422)->assertJsonPath('galat.rincian.wilayah_id.0', 'Isi desa lahanmu dulu');
    $this->putJson('/api/v1/akun/peran', ['peran' => 'petani', 'nama' => 'Tani', 'wilayah_id' => '33.10.01.2012'])
        ->assertStatus(422)->assertJsonPath('galat.rincian.wilayah_id.0', 'Desa ini belum tersedia di pilot Tani Muda. Pilih desa lain');
    $this->putJson('/api/v1/akun/peran', ['peran' => 'petani', 'nama' => ' Tani ', 'wilayah_id' => '33.10.16.2013'])
        ->assertOk()->assertJsonPath('data.pengguna.nama', 'Tani')->assertJsonPath('data.pengguna.peran', 'petani');
    $this->putJson('/api/v1/akun/peran', ['peran' => 'pembeli', 'nama' => 'X'])->assertStatus(409)->assertJsonPath('galat.kode', 'STATUS_TIDAK_SESUAI');
});

it('ubah profil, catatan petani, profil pembeli, dan akses peran', function () {
    masukDemo('petani-arif');
    $this->patchJson('/api/v1/akun', ['wilayah_id' => '33.10.01.2012'])->assertStatus(422);
    $this->patchJson('/api/v1/akun', ['zona_waktu' => 'Mars/Olympus'])->assertStatus(422);
    $this->patchJson('/api/v1/akun', ['nama' => 'Arif S.', 'terdaftar_kelompok_tani' => true])
        ->assertOk()->assertJsonPath('data.pengguna.nama', 'Arif S.')->assertJsonPath('data.pengguna.terdaftar_kelompok_tani', true);
    $this->getJson('/api/v1/akun/catatan')->assertOk()->assertJsonCount(0, 'data');
    $this->putJson('/api/v1/akun/profil-pembeli', [])->assertStatus(403)->assertJsonPath('galat.kode', 'TIDAK_DIIZINKAN');

    masukDemo('pembeli-ratna');
    $this->patchJson('/api/v1/akun', ['wilayah_id' => '33.10.01.2012'])->assertOk();
    $this->getJson('/api/v1/akun/catatan')->assertStatus(403);
    $this->putJson('/api/v1/akun/profil-pembeli', ['nama_usaha' => 'Katering Baru', 'jenis_usaha' => 'katering', 'alamat' => 'Jl. A', 'wilayah_id' => '33.10.16.2013'])
        ->assertOk()->assertJsonPath('data.status_verifikasi', 'terverifikasi')->assertJsonPath('data.nama_usaha', 'Katering Baru');
});

it('endpoint demo lokal: daftar pengguna uji, masuk sebagai, kode OTP terakhir, atur ulang', function () {
    $daftar = $this->getJson('/api/v1/demo/pengguna')->assertOk()->json('data');
    expect($daftar[0])->toBe(['id' => 'petani-arif', 'nama' => 'Arif Setiawan', 'peran' => 'petani', 'keterangan' => 'Petani aktif dengan tiga siklus dan dua lahan']);

    $this->getJson('/api/v1/demo/kode-otp?tujuan=siti.tani@contoh.id')->assertOk()->assertJsonPath('data.kode', null);
    $kode = daftarAkun();
    $this->getJson('/api/v1/demo/kode-otp?tujuan=Siti.Tani@contoh.id')->assertJsonPath('data.kode', $kode);
    $this->postJson('/api/v1/auth/sandi/lupa', ['email' => 'siti.tani@contoh.id'])->assertOk();
    $this->getJson('/api/v1/demo/kode-otp?tujuan=sandi:siti.tani@contoh.id')->assertJsonPath('data.kode', fn ($k) => is_string($k) && $k !== $kode);

    $this->postJson('/api/v1/demo/masuk', ['pengguna_id' => 'pembeli-imas'])->assertOk()->assertJsonPath('data.pengguna.peran', 'pembeli');
    $this->postJson('/api/v1/demo/masuk', ['pengguna_id' => 'tidak-ada'])->assertStatus(404);

    DB::table('pengguna')->where('id', 'petani-arif')->update(['nama' => 'Diubah']);
    $this->postJson('/api/v1/demo/atur-ulang')->assertNoContent();
    expect(DB::table('pengguna')->where('id', 'petani-arif')->value('nama'))->toBe('Arif Setiawan');
});

it('email gagal terkirim: pendaftaran dibatalkan, data yang sama bisa dipakai lagi', function () {
    config(['services.otp.driver' => 'email']);
    // SMTP yang tidak bisa dihubungi (port 1 di mesin sendiri): pengiriman pasti gagal.
    config(['mail.default' => 'smtp', 'mail.mailers.smtp.host' => '127.0.0.1', 'mail.mailers.smtp.port' => 1, 'mail.mailers.smtp.timeout' => 2]);
    $daftar = ['username' => 'gagal.kirim', 'email' => 'gagal@contoh.id', 'nomor_hp' => '085700000013', 'sandi' => 'rahasia-123', 'setuju_privasi' => true];
    $this->postJson('/api/v1/auth/daftar', $daftar)
        ->assertStatus(503)->assertJsonPath('galat.kode', 'EMAIL_GAGAL_TERKIRIM');
    expect(DB::table('pengguna')->where('username', 'gagal.kirim')->exists())->toBeFalse()
        ->and(DB::table('kode_otp')->where('nomor_hp', 'masuk:gagal@contoh.id')->exists())->toBeFalse();

    Mail::fake();
    $this->postJson('/api/v1/auth/daftar', $daftar)->assertOk();
    Mail::assertSent(KodeOtpMail::class, 1);
});

it('BREVO_API_KEY terisi: kode dikirim lewat API HTTPS Brevo, penolakan menjadi EMAIL_GAGAL_TERKIRIM', function () {
    config(['services.otp.driver' => 'email', 'services.brevo.key' => 'kunci-uji', 'mail.from.address' => 'pengirim@contoh.id']);
    Http::fake(['api.brevo.com/*' => Http::sequence()
        ->push(['messageId' => 'x'], 201)
        ->push(['message' => 'sender not valid'], 400)]);
    daftarAkun('brevo.tani', '085700000014');
    Http::assertSent(fn ($r) => $r->url() === 'https://api.brevo.com/v3/smtp/email'
        && $r->header('api-key')[0] === 'kunci-uji'
        && $r['to'][0]['email'] === 'brevo.tani@contoh.id'
        && $r['sender']['email'] === 'pengirim@contoh.id'
        && str_starts_with($r['subject'], 'Kode masuk Tani Muda: '));

    $this->postJson('/api/v1/auth/daftar', ['username' => 'brevo.gagal', 'email' => 'gagal2@contoh.id', 'nomor_hp' => '085700000015', 'sandi' => 'rahasia-123', 'setuju_privasi' => true])
        ->assertStatus(503)->assertJsonPath('galat.kode', 'EMAIL_GAGAL_TERKIRIM');
    expect(DB::table('pengguna')->where('username', 'brevo.gagal')->exists())->toBeFalse();
});

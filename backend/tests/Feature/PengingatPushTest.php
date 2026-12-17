<?php

use App\Domain\Pengingat\LayananPengingat;
use App\Domain\Pengingat\PengirimPush;
use App\Models\LanggananNotifikasi;
use App\Models\LogNotifikasi;
use Carbon\CarbonImmutable;
use Database\Seeders\DataContohSeeder;

/*
 * [AG-59] Langganan web push, pengingat terjadwal tanpa kiriman ganda, dan pengingat contoh demo.
 * Pengirim diganti tiruan sehingga tes tidak menyentuh jaringan.
 */

final class PengirimPushUji implements PengirimPush
{
    /** @var list<array{endpoint: list<string>, pesan: array<string, string>}> */
    public array $kiriman = [];

    public function __construct(public bool $siap = true) {}

    public function siap(): bool
    {
        return $this->siap;
    }

    public function kirim(iterable $langganan, array $pesan): int
    {
        $endpoint = [];
        foreach ($langganan as $l) {
            $endpoint[] = $l->endpoint;
        }
        $this->kiriman[] = ['endpoint' => $endpoint, 'pesan' => $pesan];

        return count($endpoint);
    }
}

const ENDPOINT_UJI_PENGINGAT = 'https://push.contoh.test/kirim/abc123';

function langgananUjiPengingat(string $endpoint = ENDPOINT_UJI_PENGINGAT): array
{
    return ['endpoint' => $endpoint, 'keys' => ['p256dh' => 'BKunciPublikUji', 'auth' => 'rahasiaUji']];
}

beforeEach(function () {
    DataContohSeeder::isi(CarbonImmutable::now());
    $this->pengirim = new PengirimPushUji;
    app()->instance(PengirimPush::class, $this->pengirim);
});

function masukUjiPengingat(string $id): void
{
    test()->postJson('/api/v1/demo/masuk', ['pengguna_id' => $id])->assertOk();
}

it('menyimpan langganan perangkat sekali saja, lalu menghapusnya', function () {
    masukUjiPengingat('petani-arif');
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertNoContent();
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertNoContent(); // idempoten

    expect(LanggananNotifikasi::where('endpoint', ENDPOINT_UJI_PENGINGAT)->count())->toBe(1)
        ->and(LanggananNotifikasi::first()->subscribable_id)->toBe('petani-arif');

    $this->deleteJson('/api/v1/notifikasi/langganan', ['endpoint' => ENDPOINT_UJI_PENGINGAT])->assertNoContent();
    expect(LanggananNotifikasi::count())->toBe(0);
});

it('menolak langganan yang tidak lengkap atau bukan https', function () {
    masukUjiPengingat('petani-arif');
    $this->postJson('/api/v1/notifikasi/langganan', ['endpoint' => 'http://tidak-aman.test', 'keys' => []])
        ->assertStatus(422)
        ->assertJsonPath('galat.kode', 'VALIDASI');
});

it('langganan wajib masuk', function () {
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertStatus(401);
});

it('mengirim pengingat pagi sekali saja walau scheduler berjalan berulang', function () {
    masukUjiPengingat('petani-arif');
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertNoContent();
    $layanan = app(LayananPengingat::class);
    $pagi = CarbonImmutable::now('Asia/Jakarta')->setTime(6, 15);

    $pertama = $layanan->kirimTerjadwal($pagi);
    $kedua = $layanan->kirimTerjadwal($pagi->addMinutes(15));

    expect($pertama['pagi'])->toBe(1)
        ->and($kedua['pagi'])->toBe(0)
        ->and($this->pengirim->kiriman)->toHaveCount(1)
        ->and($this->pengirim->kiriman[0]['endpoint'])->toBe([ENDPOINT_UJI_PENGINGAT])
        ->and(LogNotifikasi::where('pengguna_id', 'petani-arif')->where('jenis', 'pengingat-pagi')->count())->toBe(1);
});

it('tidak mengirim sebelum jam pagi atau tanpa kunci VAPID', function () {
    masukUjiPengingat('petani-arif');
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertNoContent();

    $subuh = app(LayananPengingat::class)->kirimTerjadwal(CarbonImmutable::now('Asia/Jakarta')->setTime(4, 0));
    $this->pengirim->siap = false;
    $tanpaKunci = app(LayananPengingat::class)->kirimTerjadwal(CarbonImmutable::now('Asia/Jakarta')->setTime(6, 30));

    expect($subuh['pagi'])->toBe(0)
        ->and($tanpaKunci['pagi'])->toBe(0)
        ->and($this->pengirim->kiriman)->toBe([]);
});

it('mode demo: pengingat contoh langsung ke perangkat akun yang sedang masuk', function () {
    masukUjiPengingat('petani-arif');
    $this->postJson('/api/v1/notifikasi/langganan', langgananUjiPengingat())->assertNoContent();

    $this->postJson('/api/v1/demo/kirim-pengingat')
        ->assertOk()
        ->assertJsonPath('data.terkirim', 1)
        ->assertJsonPath('data.perangkat', 1)
        ->assertJsonPath('data.siap', true);
    expect($this->pengirim->kiriman)->toHaveCount(1)
        ->and(LogNotifikasi::count())->toBe(0);
});

it('mode demo: tanpa perangkat terdaftar, tidak ada yang dikirim', function () {
    masukUjiPengingat('petani-arif');

    $this->postJson('/api/v1/demo/kirim-pengingat')
        ->assertOk()
        ->assertJsonPath('data.terkirim', 0)
        ->assertJsonPath('data.perangkat', 0);
});

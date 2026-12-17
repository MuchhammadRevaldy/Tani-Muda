<?php

use App\Domain\Pengingat\IsiPengingat;

/*
 * Port PHP lib/pengingat.ts ([AG-59], P2-02): kasus yang sama dengan sisi frontend.
 */

$semua = ['sekali' => true, 'berulang' => true, 'ukur' => true];
$tugas = fn (string $id, string $tanggal, string $tipe = 'sekali', string $status = 'belum', ?string $pola = null) => [
    'id' => $id, 'resep_tugas_id' => $pola ?? "pola-{$id}", 'judul' => "Tugas {$id}", 'tipe' => $tipe, 'tanggal' => $tanggal, 'status' => $status,
];

it('mengirim tugas terlambat lebih dulu, lalu tugas hari ini; besok dan yang selesai tidak ikut', function () use ($semua, $tugas) {
    $hasil = IsiPengingat::tugasUntukNotifikasi([
        $tugas('a', '2026-12-17'),
        $tugas('b', '2026-12-15'),
        $tugas('c', '2026-12-18'),
        $tugas('d', '2026-12-17', status: 'selesai'),
    ], $semua, '2026-12-17');

    expect($hasil['kirim'])->toBeTrue()
        ->and(array_column($hasil['butir'], 'tugas_id'))->toBe(['b', 'a'])
        ->and($hasil['butir'][0]['terlambat'])->toBeTrue();
});

it('tugas berulang yang tertunggak beberapa kali cukup disebut sekali', function () use ($semua, $tugas) {
    $hasil = IsiPengingat::tugasUntukNotifikasi([
        $tugas('s1', '2026-12-14', 'berulang', pola: 'siram'),
        $tugas('s2', '2026-12-16', 'berulang', pola: 'siram'),
        $tugas('s3', '2026-12-17', 'berulang', pola: 'siram'),
    ], $semua, '2026-12-17');

    expect(array_column($hasil['butir'], 'tugas_id'))->toBe(['s1']);
});

it('tipe yang dimatikan tidak diingatkan; semua tipe mati berarti tanpa pengingat pagi', function () use ($tugas) {
    $sebagian = IsiPengingat::tugasUntukNotifikasi([$tugas('u', '2026-12-17', 'ukur'), $tugas('k', '2026-12-17')],
        ['sekali' => true, 'berulang' => true, 'ukur' => false], '2026-12-17');
    $mati = IsiPengingat::tugasUntukNotifikasi([$tugas('k', '2026-12-17')],
        ['sekali' => false, 'berulang' => false, 'ukur' => false], '2026-12-17');

    expect(array_column($sebagian['butir'], 'tugas_id'))->toBe(['k'])
        ->and($mati)->toBe(['tanpa_pengingat_pagi' => true, 'kirim' => false, 'butir' => []]);
});

it('pengingat sore hanya bila aktif dan masih ada tugas', function () use ($semua, $tugas) {
    expect(IsiPengingat::perluPengingatSore([$tugas('a', '2026-12-17')], $semua, true, '2026-12-17'))->toBeTrue()
        ->and(IsiPengingat::perluPengingatSore([$tugas('a', '2026-12-17')], $semua, false, '2026-12-17'))->toBeFalse()
        ->and(IsiPengingat::perluPengingatSore([$tugas('a', '2026-12-17', status: 'selesai')], $semua, true, '2026-12-17'))->toBeFalse();
});

it('menyusun judul, isi singkat, dan tujuan saat diketuk', function () {
    $satu = IsiPengingat::pesan([['tugas_id' => 't1', 'judul' => 'Siram sawi', 'terlambat' => false]]);
    $banyak = IsiPengingat::pesan([
        ['tugas_id' => 't1', 'judul' => 'Pupuk susulan', 'terlambat' => true],
        ['tugas_id' => 't2', 'judul' => 'Siram sawi', 'terlambat' => false],
        ['tugas_id' => 't3', 'judul' => 'Cek hama', 'terlambat' => false],
    ]);

    expect($satu)->toBe(['judul' => 'Tugas kebun hari ini', 'isi' => 'Siram sawi.', 'url' => '/tugas/t1', 'tag' => 'pengingat-pagi'])
        ->and($banyak['judul'])->toBe('1 tugas kebun terlambat')
        ->and($banyak['isi'])->toBe('Pupuk susulan, Siram sawi, dan 1 lainnya.')
        ->and($banyak['url'])->toBe('/beranda')
        ->and(IsiPengingat::pesan([['tugas_id' => 't1', 'judul' => 'Siram', 'terlambat' => false]], 'sore')['judul'])
        ->toBe('Masih ada tugas kebun hari ini');
});

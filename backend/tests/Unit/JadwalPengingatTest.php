<?php

use App\Domain\Pengingat\JadwalPengingat;

/* Aturan jam pengingat yang diatur sendiri; kasus yang sama di frontend/src/lib/jadwal-pengingat.test.ts. */

it('jam pagi 04:00–11:00 dan jam sore 12:00–21:00, format HH:MM', function () {
    foreach (['04:00', '05:45', '11:00'] as $j) {
        expect(JadwalPengingat::jamPagiSah($j))->toBeTrue($j);
    }
    foreach (['03:59', '11:01', '6:00', '06:60', 'pagi', null] as $j) {
        expect(JadwalPengingat::jamPagiSah($j))->toBeFalse((string) $j);
    }
    expect(JadwalPengingat::jamSoreSah('12:00'))->toBeTrue()
        ->and(JadwalPengingat::jamSoreSah('21:00'))->toBeTrue()
        ->and(JadwalPengingat::jamSoreSah('21:01'))->toBeFalse()
        ->and(JadwalPengingat::jamSoreSah('11:59'))->toBeFalse();
});

it('jendela kirim dimulai tepat pada jamnya dan berakhir sebelum batas', function () {
    expect(JadwalPengingat::dalamJendela('14:00', '14:00'))->toBeTrue()
        ->and(JadwalPengingat::dalamJendela('14:59', '14:00'))->toBeTrue()
        ->and(JadwalPengingat::dalamJendela('15:00', '14:00'))->toBeFalse()
        ->and(JadwalPengingat::dalamJendela('13:59', '14:00'))->toBeFalse()
        ->and(JadwalPengingat::dalamJendela('08:30', '06:00', 180))->toBeTrue();
});

it('sekali hanya pada tanggalnya, harian sejak tanggalnya, mingguan tiap 7 hari', function () {
    expect(JadwalPengingat::jatuhPada('sekali', '2026-12-20', '2026-12-20'))->toBeTrue()
        ->and(JadwalPengingat::jatuhPada('sekali', '2026-12-20', '2026-12-21'))->toBeFalse()
        ->and(JadwalPengingat::jatuhPada('harian', '2026-12-20', '2026-12-19'))->toBeFalse()
        ->and(JadwalPengingat::jatuhPada('harian', '2026-12-20', '2027-01-05'))->toBeTrue()
        ->and(JadwalPengingat::jatuhPada('mingguan', '2026-12-20', '2026-12-27'))->toBeTrue()
        ->and(JadwalPengingat::jatuhPada('mingguan', '2026-12-20', '2026-12-26'))->toBeFalse()
        ->and(JadwalPengingat::jatuhPada('mingguan', '2026-12-20', '2026-12-13'))->toBeFalse();
});

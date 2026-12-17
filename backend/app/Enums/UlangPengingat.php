<?php

namespace App\Enums;

/** Pengulangan pengingat buatan petani. Nilai sama dengan kontrak-api.md bagian 2. */
enum UlangPengingat: string
{
    use NilaiEnum;

    case Sekali = 'sekali';
    case Harian = 'harian';
    case Mingguan = 'mingguan';
}

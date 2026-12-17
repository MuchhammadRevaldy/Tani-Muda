<?php

namespace App\Domain\Pengingat;

use App\Models\LanggananNotifikasi;

/**
 * Saluran pengiriman web push. Dipisah dari logika pengingat (P2-02) supaya tes bisa memakai
 * pengirim tiruan tanpa jaringan.
 */
interface PengirimPush
{
    /** Kunci VAPID sudah diatur sehingga push bisa dikirim. */
    public function siap(): bool;

    /**
     * Kirim satu pesan ke semua langganan; langganan yang sudah kedaluwarsa dihapus.
     *
     * @param  iterable<LanggananNotifikasi>  $langganan
     * @param  array{judul: string, isi: string, url: string, tag: string}  $pesan
     * @return int jumlah perangkat yang menerima
     */
    public function kirim(iterable $langganan, array $pesan): int;
}

<?php

use App\Support\Skema;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Penonaktifan akun oleh admin disertai alasan yang ditampilkan ke pemilik akun, dan permintaan
 * pemulihan dari akun yang dinonaktifkan untuk diproses admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pengguna', function (Blueprint $t) {
            $t->string('alasan_nonaktif', 300)->nullable()->after('status_akun');
            $t->timestamp('dinonaktifkan_pada')->nullable()->after('alasan_nonaktif');
        });

        Schema::create('permintaan_pemulihan', function (Blueprint $t) {
            Skema::id($t);
            Skema::rujukan($t, 'pengguna_id');
            $t->string('pesan', 500);
            $t->enum('status', ['menunggu', 'disetujui', 'ditolak'])->default('menunggu');
            $t->string('catatan_admin', 300)->nullable();
            $t->timestamp('diproses_pada')->nullable();
            Skema::waktu($t);
            $t->index(['status', 'dibuat_pada']);
            $t->index(['pengguna_id', 'dibuat_pada']);
            $t->foreign('pengguna_id')->references('id')->on('pengguna')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permintaan_pemulihan');
        Schema::table('pengguna', fn (Blueprint $t) => $t->dropColumn(['alasan_nonaktif', 'dinonaktifkan_pada']));
    }
};

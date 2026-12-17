<?php

use App\Support\Skema;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Pengingat yang bisa diatur sendiri:
 * - jam pagi bebas 04:00–11:00 (sebelumnya pilihan 05:00–07:00) dan jam sore 12:00–21:00
 *   (sebelumnya tetap 16:00);
 * - pengingat buatan petani per siklus (judul, jam, sekali/harian/mingguan), dikirim lewat web push.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE `pengaturan_pengingat` DROP CONSTRAINT `pengaturan_pengingat_jam_pagi`');
        Schema::table('pengaturan_pengingat', function (Blueprint $t) {
            $t->char('jam_sore', 5)->default('16:00')->after('pengingat_sore');
        });
        Skema::periksa('pengaturan_pengingat', 'pengaturan_pengingat_jam_pagi', "`jam_pagi` BETWEEN '04:00' AND '11:00'");
        Skema::periksa('pengaturan_pengingat', 'pengaturan_pengingat_jam_sore', "`jam_sore` BETWEEN '12:00' AND '21:00'");

        Schema::create('pengingat_pribadi', function (Blueprint $t) {
            Skema::id($t);
            Skema::rujukan($t, 'pengguna_id');
            Skema::rujukan($t, 'siklus_id')->nullable();
            $t->string('judul', 80);
            $t->string('catatan', 200)->nullable();
            $t->char('jam', 5);
            $t->enum('ulang', ['sekali', 'harian', 'mingguan']);
            $t->date('tanggal');
            $t->boolean('aktif')->default(true);
            Skema::waktu($t);
            $t->index(['pengguna_id', 'aktif']);
            $t->foreign('pengguna_id')->references('id')->on('pengguna')->cascadeOnDelete();
            $t->foreign('siklus_id')->references('id')->on('siklus_tanam')->cascadeOnDelete();
        });
        Skema::periksa('pengingat_pribadi', 'pengingat_pribadi_jam', "`jam` REGEXP '^([01][0-9]|2[0-3]):[0-5][0-9]$'");
    }

    public function down(): void
    {
        Schema::dropIfExists('pengingat_pribadi');
        DB::statement('ALTER TABLE `pengaturan_pengingat` DROP CONSTRAINT `pengaturan_pengingat_jam_sore`');
        DB::statement('ALTER TABLE `pengaturan_pengingat` DROP CONSTRAINT `pengaturan_pengingat_jam_pagi`');
        Schema::table('pengaturan_pengingat', fn (Blueprint $t) => $t->dropColumn('jam_sore'));
        Skema::periksa('pengaturan_pengingat', 'pengaturan_pengingat_jam_pagi', "`jam_pagi` BETWEEN '05:00' AND '07:00'");
    }
};

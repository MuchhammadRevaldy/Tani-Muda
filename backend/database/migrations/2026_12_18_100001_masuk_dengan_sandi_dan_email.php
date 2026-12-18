<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Masuk dengan username atau email dan sandi, lalu kode OTP lewat email (menggantikan masuk dengan
 * nomor HP saja, D-04). Pengguna lama diberi username = id dan email contoh. `sandi` hanya hash
 * bcrypt dan tidak pernah ada di respons; `akun_uji` untuk akun data contoh yang boleh masuk tanpa
 * OTP. Tujuan kode OTP diperlebar dari nomor HP menjadi email ("masuk:…", "sandi:…").
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pengguna', function (Blueprint $t) {
            $t->string('username', 30)->nullable()->after('id');
            $t->string('email', 191)->nullable()->after('username');
            $t->timestamp('email_terverifikasi_pada')->nullable()->after('email');
            $t->string('sandi')->nullable()->after('email_terverifikasi_pada');
            $t->boolean('akun_uji')->default(false)->after('sandi');
        });
        DB::table('pengguna')->whereNull('username')->update([
            'username' => DB::raw('id'),
            'email' => DB::raw("CONCAT(id, '@contoh.tanimuda.id')"),
        ]);
        // Unik, tetapi boleh kosong di basis data untuk baris yang dibuat langsung (tes, impor);
        // daftar akun selalu mengisi keduanya.
        Schema::table('pengguna', function (Blueprint $t) {
            $t->unique('username');
            $t->unique('email');
        });

        Schema::table('kode_otp', function (Blueprint $t) {
            $t->string('nomor_hp', 200)->change();
        });
    }

    public function down(): void
    {
        DB::table('kode_otp')->whereRaw('CHAR_LENGTH(nomor_hp) > 16')->delete();
        Schema::table('kode_otp', function (Blueprint $t) {
            $t->string('nomor_hp', 16)->change();
        });
        Schema::table('pengguna', function (Blueprint $t) {
            $t->dropUnique(['username']);
            $t->dropUnique(['email']);
            $t->dropColumn(['username', 'email', 'email_terverifikasi_pada', 'sandi', 'akun_uji']);
        });
    }
};

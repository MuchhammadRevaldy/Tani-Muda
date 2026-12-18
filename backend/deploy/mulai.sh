#!/bin/sh
# Perintah mulai container Railway: migrasi, isi data contoh sekali (bila SEED_DATA_CONTOH=1 dan
# tabel pengguna masih kosong), cache konfigurasi, penjadwal pengingat di latar, lalu server HTTP.
set -e

php artisan migrate --force

if [ "${SEED_DATA_CONTOH:-0}" = "1" ]; then
  JUMLAH=$(php artisan tinker --execute="echo \Illuminate\Support\Facades\DB::table('pengguna')->count();" | tail -n 1)
  if [ "$JUMLAH" = "0" ]; then
    echo "Mengisi wilayah dan data contoh (sekali saja)..."
    php artisan db:seed --force
  fi
fi

# Sandi akun data contoh mengikuti SANDI_AKUN_DEMO terbaru (ganti variabel lalu deploy ulang).
php artisan demo:sandi || true

php artisan storage:link >/dev/null 2>&1 || true
php artisan config:cache
php artisan route:cache

# Pengingat tiap 15 menit (routes/console.php) berjalan di proses yang sama.
php artisan schedule:work >/dev/null 2>&1 &

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8080}"

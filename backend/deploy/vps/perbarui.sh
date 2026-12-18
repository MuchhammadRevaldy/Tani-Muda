#!/usr/bin/env bash
# Perbarui backend Tani Muda di VPS ke commit terbaru branch prod (jalankan sebagai root):
#   bash /var/www/tani-muda/backend/deploy/vps/perbarui.sh
set -euo pipefail
AKAR="/var/www/tani-muda"
cd "$AKAR"
git fetch --depth 1 origin prod
git reset --hard origin/prod
cd backend
export COMPOSER_ALLOW_SUPERUSER=1
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan demo:lengkapi || true
php artisan demo:sandi || true
chown -R www-data:www-data storage bootstrap/cache
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
systemctl reload php8.3-fpm
curl -s -H 'Host: localhost' http://127.0.0.1/api/v1/kesehatan
echo

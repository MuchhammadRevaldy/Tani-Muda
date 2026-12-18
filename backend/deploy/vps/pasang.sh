#!/usr/bin/env bash
# Pasang backend Tani Muda (versi prod) di VPS Ubuntu 24.04 baru, sebagai root:
#   curl -fsSL https://raw.githubusercontent.com/MuchhammadRevaldy/Tani-Muda/prod/backend/deploy/vps/pasang.sh -o pasang.sh
#   bash pasang.sh
#
# Yang dipasang: swap 2 GB, Nginx (hanya untuk 127.0.0.1, dibuka ke internet lewat Cloudflare
# Tunnel), PHP 8.3-FPM, MariaDB, Composer, cloudflared, kode branch prod di /var/www/tani-muda,
# basis data berisi wilayah dan data demo, cron penjadwal pengingat, dan cadangan basis data tiap
# malam (7 hari terakhir). Rahasia ditanyakan tanpa ditampilkan di layar dan hanya ditulis ke .env.
# Aman dijalankan ulang: langkah yang sudah selesai dilewati.
set -euo pipefail

REPO="https://github.com/MuchhammadRevaldy/Tani-Muda.git"
CABANG="prod"
AKAR="/var/www/tani-muda"
BACKEND="$AKAR/backend"
DB_NAMA="tani_muda"
DB_USER="tanimuda"
FRONTEND="https://tani-muda-app.vercel.app"
PHP="8.3"

langkah() { printf '\n\033[1;32m==> %s\033[0m\n' "$1"; }
[ "$(id -u)" = "0" ] || { echo "Jalankan sebagai root."; exit 1; }

langkah "1/9 Zona waktu dan swap 2 GB (RAM 2 GB perlu cadangan saat composer dan seeder)"
timedatectl set-timezone Asia/Jakarta || true
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

langkah "2/9 Paket sistem: Nginx, PHP $PHP, MariaDB, Git"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nginx mariadb-server git unzip curl ca-certificates \
  "php$PHP-fpm" "php$PHP-cli" "php$PHP-mysql" "php$PHP-mbstring" "php$PHP-xml" "php$PHP-curl" \
  "php$PHP-zip" "php$PHP-bcmath" "php$PHP-gmp" "php$PHP-intl"
if ! command -v composer >/dev/null; then
  curl -fsSL https://getcomposer.org/installer -o /tmp/composer-setup.php
  php /tmp/composer-setup.php --install-dir=/usr/local/bin --filename=composer
fi
if ! command -v cloudflared >/dev/null; then
  curl -fsSL -o /tmp/cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
  dpkg -i /tmp/cloudflared.deb
fi

langkah "3/9 Kode branch $CABANG"
if [ -d "$AKAR/.git" ]; then
  git -C "$AKAR" fetch --depth 1 origin "$CABANG" && git -C "$AKAR" reset --hard "origin/$CABANG"
else
  git clone --depth 1 --branch "$CABANG" "$REPO" "$AKAR"
fi

langkah "4/9 Basis data MariaDB"
systemctl enable --now mariadb
if [ ! -f /root/.tani-muda-db ]; then
  openssl rand -hex 24 > /root/.tani-muda-db && chmod 600 /root/.tani-muda-db
fi
DB_SANDI="$(cat /root/.tani-muda-db)"
mysql -e "CREATE DATABASE IF NOT EXISTS $DB_NAMA CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_SANDI';
ALTER USER '$DB_USER'@'localhost' IDENTIFIED BY '$DB_SANDI';
GRANT ALL PRIVILEGES ON $DB_NAMA.* TO '$DB_USER'@'localhost'; FLUSH PRIVILEGES;"

langkah "5/9 Berkas .env (rahasia ditanyakan tanpa tampil di layar)"
cd "$BACKEND"
if [ ! -f .env ]; then
  tanya() { local v; read -r -s -p "$1: " v; echo >&2; printf '%s' "$v"; }
  echo "Isi rahasia berikut (tempel lalu Enter; tidak terlihat di layar). Kosongkan bila belum ada."
  BREVO="$(tanya 'BREVO_API_KEY (xkeysib-...)')"
  read -r -p "MAIL_FROM_ADDRESS (email sender Brevo yang terverifikasi): " PENGIRIM
  SANDI_DEMO="$(tanya 'SANDI_AKUN_DEMO (sandi akun demo juri, min. 8 karakter)')"
  AI_KEY="$(tanya 'OPENAI_API_KEY (key Dattio)')"
  VAPID_PUB="$(tanya 'VAPID_PUBLIC_KEY')"
  VAPID_PRIV="$(tanya 'VAPID_PRIVATE_KEY')"
  BERITA="$(tanya 'BERITA_API_KEY (boleh kosong)')"
  umask 077
  cat > .env <<ENV
APP_NAME="Tani Muda"
APP_ENV=production
APP_DEBUG=false
APP_KEY=
APP_URL=$FRONTEND
FRONTEND_URL=$FRONTEND
APP_LOCALE=id
APP_FALLBACK_LOCALE=en
APP_ZONA_WAKTU_TAMPILAN=Asia/Jakarta
LOG_CHANNEL=daily
LOG_LEVEL=warning
DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=$DB_NAMA
DB_USERNAME=$DB_USER
DB_PASSWORD=$DB_SANDI
SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_DOMAIN=
SESSION_SECURE_COOKIE=true
SANCTUM_STATEFUL_DOMAINS=tani-muda-app.vercel.app
CACHE_STORE=database
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=local
OTP_DRIVER=email
MAIL_MAILER=log
BREVO_API_KEY="$BREVO"
MAIL_FROM_ADDRESS="$PENGIRIM"
MAIL_FROM_NAME="Tani Muda"
SANDI_AKUN_DEMO="$SANDI_DEMO"
TAMPILKAN_RESEP_CONTOH=true
WILAYAH_PROVINSI_AKTIF=33
AI_DRIVER=openai
AI_BASE_URL=https://api.dattioai.com/v1
OPENAI_API_KEY="$AI_KEY"
AI_MODEL_TEKS=glm-5.3
AI_MODEL_GAMBAR=deepseek-v4-flash-vision-exp
VAPID_PUBLIC_KEY="$VAPID_PUB"
VAPID_PRIVATE_KEY="$VAPID_PRIV"
BERITA_API_KEY="$BERITA"
ENV
  umask 022
else
  echo ".env sudah ada, tidak diubah."
fi

langkah "6/9 Dependensi PHP, migrasi, wilayah dan data demo"
export COMPOSER_ALLOW_SUPERUSER=1
composer install --no-dev --optimize-autoloader --no-interaction
grep -q '^APP_KEY=base64:' .env || php artisan key:generate --force
php artisan migrate --force
if [ "$(php artisan tinker --execute="echo \Illuminate\Support\Facades\DB::table('pengguna')->count();" | tail -n 1)" = "0" ]; then
  echo "Mengisi wilayah dan data demo (beberapa menit)..."
  php artisan db:seed --force
fi
php artisan demo:sandi || true
chown -R www-data:www-data storage bootstrap/cache .env
chmod -R ug+rwX storage bootstrap/cache
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache

langkah "7/9 Nginx (hanya 127.0.0.1:80, untuk Cloudflare Tunnel) dan PHP-FPM"
cat > /etc/nginx/sites-available/tani-muda <<NGINX
server {
    listen 127.0.0.1:80 default_server;
    server_name _;
    root $BACKEND/public;
    index index.php;
    client_max_body_size 12m;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php\$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php$PHP-fpm.sock;
        fastcgi_read_timeout 90s;
    }

    location ~ /\.(?!well-known) { deny all; }
}
NGINX
ln -sf /etc/nginx/sites-available/tani-muda /etc/nginx/sites-enabled/tani-muda
rm -f /etc/nginx/sites-enabled/default
sed -i 's/^upload_max_filesize = .*/upload_max_filesize = 10M/; s/^post_max_size = .*/post_max_size = 12M/' "/etc/php/$PHP/fpm/php.ini"
nginx -t
systemctl enable "php$PHP-fpm" nginx
# Restart, bukan reload: Nginx bawaan yang menyala saat apt install masih memegang 0.0.0.0:80.
systemctl restart "php$PHP-fpm" nginx

langkah "8/9 Cron: penjadwal pengingat tiap menit dan cadangan basis data tiap malam 02.00"
mkdir -p /var/backups/tani-muda && chmod 700 /var/backups/tani-muda
cat > /etc/cron.d/tani-muda <<CRON
* * * * * www-data cd $BACKEND && php artisan schedule:run >> /dev/null 2>&1
0 2 * * * root mysqldump --single-transaction $DB_NAMA | gzip > /var/backups/tani-muda/tani_muda-\$(date +\%F).sql.gz && find /var/backups/tani-muda -name '*.sql.gz' -mtime +7 -delete
CRON
chmod 644 /etc/cron.d/tani-muda

langkah "9/9 Pemeriksaan"
curl -s -H 'Host: localhost' http://127.0.0.1/api/v1/kesehatan || true
echo
echo "Selesai. Langkah berikutnya: pasang Cloudflare Tunnel (perintah 'cloudflared service install <token>' dari dashboard Cloudflare)"
echo "dengan Public Hostname api.tani-muda.my.id -> http://127.0.0.1:80"

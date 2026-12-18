# Backend Tani Muda untuk Railway (versi prod). Konteks build = akar repo, karena backend membaca
# ../shared (data contoh dan wilayah). Di Railway: Root Directory kosong, variabel
# RAILWAY_DOCKERFILE_PATH=backend/Dockerfile. Rahasia hanya dari variabel Railway, tidak di image.
FROM php:8.3-cli-bookworm

RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip libzip-dev libgmp-dev libicu-dev \
    && docker-php-ext-install pdo_mysql bcmath gmp intl zip pcntl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app/backend

# Dependensi dulu supaya lapisan ini tetap tersimpan saat kode berubah.
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --prefer-dist --no-autoloader

COPY shared /app/shared
COPY backend /app/backend
RUN composer dump-autoload --optimize --no-dev \
    && rm -f .env \
    && chmod +x deploy/mulai.sh

# Server bawaan PHP dengan beberapa worker, supaya satu permintaan AI yang lama tidak menahan yang lain.
ENV PHP_CLI_SERVER_WORKERS=8

CMD ["sh", "deploy/mulai.sh"]

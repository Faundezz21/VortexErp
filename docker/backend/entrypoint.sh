#!/usr/bin/env bash
set -e

if [ ! -f .env ]; then
  cp .env.example .env
fi

if [ ! -d vendor ]; then
  composer install --no-interaction --prefer-dist --optimize-autoloader
fi

php artisan key:generate --force --no-interaction || true
php artisan migrate --force --no-interaction
php artisan db:seed --force --no-interaction
php artisan l5-swagger:generate || true

chown -R www-data:www-data storage bootstrap/cache

exec php-fpm

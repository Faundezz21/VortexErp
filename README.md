<p align="left">
  <img src="assets/logo.svg" alt="vortexerp logo" width="56" height="56" />
</p>

# vortexerp

erp de logistica, bodegas, inventario por lotes (fefo), compras, despachos, flota, tesoreria y kardex.
frontend en react + typescript + vite y api rest en laravel con sanctum y swagger.

## estructura

- `backend/` api rest en laravel 13, sanctum y l5-swagger
- `frontend/` spa en react, typescript, vite y tailwind css
- `docker/` configuracion de php-fpm, nginx y frontend
- `docker-compose.yml` levantamiento completo con mysql 8

## requisitos

- docker y docker compose (opcional)
- php 8.2+, composer, node 20+ y npm (para ejecucion local)

## ejecucion con docker

```bash
docker compose up -d --build
```

urls:
- frontend: http://localhost:5173
- api health: http://localhost:8000/api/health
- swagger: http://localhost:8000/api/documentation

## ejecucion local

backend:
```bash
cd backend
composer install
php artisan migrate:fresh --seed
php artisan l5-swagger:generate
php artisan serve --port=8000
```

frontend:
```bash
cd frontend
npm install
npm run dev
```

## cuentas demo

todas usan la clave `password123`:
- admin: `admin@vortexerp.com`
- gerente: `manager@vortexerp.com`
- operador: `cajero@vortexerp.com`

## pruebas

```bash
cd backend
php artisan test
```

```bash
cd frontend
npm run build
```

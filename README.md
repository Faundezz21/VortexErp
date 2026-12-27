<p align="left">
  <img src="assets/logo.svg" alt="VortexERP logo" width="56" height="56" />
</p>

# VortexERP

Desarrollado por [Faundezz21](https://github.com/Faundezz21) · [Portafolio](https://cfdevelopment.cl)

<p align="left">
  <a href="https://vortexerp.cfdevelopment.cl"><img src="https://img.shields.io/badge/Demo_en_vivo-vortexerp.cfdevelopment.cl-E5243B?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Demo en vivo" /></a>
</p>

ERP integral de logística, bodegas, inventario por lotes (FEFO), compras, despachos, flota, tesorería y kardex valorizado. Frontend en **React + TypeScript + Vite** y API REST en **Laravel 13** con Sanctum y Swagger.

<p align="center">
  <img src="https://cfdevelopment.cl/assets/projects/viaterra-vortexerp.png" alt="Panel de VortexERP con módulos de logística, bodegas y kardex" width="100%" />
</p>

## Estructura

- `backend/` API REST en Laravel 13, Sanctum y L5-Swagger
- `frontend/` SPA en React, TypeScript, Vite y Tailwind CSS
- `docker/` configuración de PHP-FPM, Nginx y frontend
- `docker-compose.yml` levantamiento completo con MySQL 8

## Requisitos

- Docker y Docker Compose (opcional)
- PHP 8.2+, Composer, Node 20+ y npm (para ejecución local)

## Ejecución con Docker

```bash
docker compose up -d --build
```

URLs:
- Frontend: `http://localhost:5173`
- API Health: `http://localhost:8000/api/health`
- Swagger: `http://localhost:8000/api/documentation`

## Ejecución local

Backend:
```bash
cd backend
composer install
php artisan migrate:fresh --seed
php artisan l5-swagger:generate
php artisan serve --port=8000
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Cuentas demo

Todas usan la clave `password123`:
- Admin: `admin@vortexerp.com`
- Gerente: `manager@vortexerp.com`
- Operador: `cajero@vortexerp.com`

## Pruebas

```bash
cd backend
php artisan test
```

```bash
cd frontend
npm run build
```

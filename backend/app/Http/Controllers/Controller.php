<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'VortexERP API',
    description: 'API REST empresarial para VortexERP: Inventario con lotes/vencimientos (FEFO), Compras, Ventas/POS, Kardex, Clientes, Proveedores y Control de Acceso con Laravel Sanctum.',
    contact: new OA\Contact(name: 'VortexERP Team', email: 'soporte@vortexerp.com')
)]
#[OA\Server(url: '/api/v1', description: 'VortexERP API v1')]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Sanctum Token',
    description: 'Ingresa el token obtenido en /auth/login (sin el prefijo Bearer)'
)]
abstract class Controller
{
    //
}

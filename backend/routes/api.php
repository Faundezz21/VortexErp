<?php

use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\PurchaseOrderController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\SalesOrderController;
use App\Http\Controllers\Api\V1\ShipmentController;
use App\Http\Controllers\Api\V1\StockMovementController;
use App\Http\Controllers\Api\V1\SupplierController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\VehicleController;
use App\Http\Controllers\Api\V1\WarehouseController;
use App\Http\Controllers\Api\V1\WarehouseTransferController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'service' => 'VortexERP API',
    'version' => '1.0.0',
]));

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/register', [AuthController::class, 'register']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Lectura general (admin, manager, cashier, viewer)
        Route::get('/dashboard', [DashboardController::class, 'index']);
        Route::get('/categories', [CategoryController::class, 'index']);
        Route::get('/warehouses', [WarehouseController::class, 'index']);
        Route::get('/products', [ProductController::class, 'index']);
        Route::get('/products/{product}', [ProductController::class, 'show']);
        Route::get('/suppliers', [SupplierController::class, 'index']);
        Route::get('/customers', [CustomerController::class, 'index']);
        Route::get('/stock-movements', [StockMovementController::class, 'index']);
        Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
        Route::get('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
        Route::get('/sales-orders', [SalesOrderController::class, 'index']);
        Route::get('/sales-orders/{salesOrder}', [SalesOrderController::class, 'show']);
        Route::get('/warehouse-transfers', [WarehouseTransferController::class, 'index']);
        Route::get('/shipments', [ShipmentController::class, 'index']);
        Route::get('/vehicles', [VehicleController::class, 'index']);
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::get('/users', [UserController::class, 'index']);

        // Operaciones de mostrador / despacho (admin, manager, cashier)
        Route::middleware('role:admin,manager,cashier')->group(function () {
            Route::post('/sales-orders', [SalesOrderController::class, 'store']);
            Route::post('/customers', [CustomerController::class, 'store']);
            Route::put('/customers/{customer}', [CustomerController::class, 'update']);
            Route::post('/shipments', [ShipmentController::class, 'store']);
            Route::patch('/shipments/{shipment}/status', [ShipmentController::class, 'updateStatus']);
        });

        // Gestión y operaciones críticas (admin, manager)
        Route::middleware('role:admin,manager')->group(function () {
            Route::post('/categories', [CategoryController::class, 'store']);
            Route::put('/categories/{category}', [CategoryController::class, 'update']);
            Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

            Route::post('/warehouses', [WarehouseController::class, 'store']);
            Route::put('/warehouses/{warehouse}', [WarehouseController::class, 'update']);

            Route::post('/products', [ProductController::class, 'store']);
            Route::put('/products/{product}', [ProductController::class, 'update']);
            Route::delete('/products/{product}', [ProductController::class, 'destroy']);

            Route::post('/suppliers', [SupplierController::class, 'store']);
            Route::put('/suppliers/{supplier}', [SupplierController::class, 'update']);
            Route::delete('/suppliers/{supplier}', [SupplierController::class, 'destroy']);

            Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);

            Route::post('/stock-movements/adjust', [StockMovementController::class, 'adjust']);
            Route::post('/warehouse-transfers', [WarehouseTransferController::class, 'store']);

            Route::post('/purchase-orders', [PurchaseOrderController::class, 'store']);
            Route::post('/purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive']);
            Route::post('/purchase-orders/{purchaseOrder}/cancel', [PurchaseOrderController::class, 'cancel']);

            Route::post('/sales-orders/{salesOrder}/cancel', [SalesOrderController::class, 'cancel']);

            Route::post('/vehicles', [VehicleController::class, 'store']);
            Route::patch('/vehicles/{vehicle}/status', [VehicleController::class, 'updateStatus']);

            Route::post('/payments', [PaymentController::class, 'store']);
            Route::patch('/payments/{payment}/mark-paid', [PaymentController::class, 'markPaid']);

            Route::get('/reports/inventory-valuation', [ReportController::class, 'inventoryValuation']);
            Route::get('/audit-logs', [AuditLogController::class, 'index']);
        });

        // Solo administrador
        Route::middleware('role:admin')->group(function () {
            Route::post('/users', [UserController::class, 'store']);
            Route::put('/users/{user}', [UserController::class, 'update']);
        });
    });
});

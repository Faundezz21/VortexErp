<?php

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
    // Public auth routes
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/register', [AuthController::class, 'register']);

    // Protected Sanctum routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::apiResource('categories', CategoryController::class)->except(['show']);
        Route::apiResource('warehouses', WarehouseController::class)->except(['show', 'destroy']);
        Route::apiResource('products', ProductController::class);
        Route::apiResource('suppliers', SupplierController::class)->except(['show']);
        Route::apiResource('customers', CustomerController::class)->except(['show']);

        Route::get('/stock-movements', [StockMovementController::class, 'index']);
        Route::post('/stock-movements/adjust', [StockMovementController::class, 'adjust']);

        Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
        Route::post('/purchase-orders', [PurchaseOrderController::class, 'store']);
        Route::get('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
        Route::post('/purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive']);
        Route::post('/purchase-orders/{purchaseOrder}/cancel', [PurchaseOrderController::class, 'cancel']);

        Route::get('/sales-orders', [SalesOrderController::class, 'index']);
        Route::post('/sales-orders', [SalesOrderController::class, 'store']);
        Route::get('/sales-orders/{salesOrder}', [SalesOrderController::class, 'show']);
        Route::post('/sales-orders/{salesOrder}/cancel', [SalesOrderController::class, 'cancel']);

        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);

        Route::get('/warehouse-transfers', [WarehouseTransferController::class, 'index']);
        Route::post('/warehouse-transfers', [WarehouseTransferController::class, 'store']);

        Route::get('/shipments', [ShipmentController::class, 'index']);
        Route::post('/shipments', [ShipmentController::class, 'store']);
        Route::patch('/shipments/{shipment}/status', [ShipmentController::class, 'updateStatus']);

        Route::get('/reports/inventory-valuation', [ReportController::class, 'inventoryValuation']);

        Route::get('/vehicles', [VehicleController::class, 'index']);
        Route::post('/vehicles', [VehicleController::class, 'store']);
        Route::patch('/vehicles/{vehicle}/status', [VehicleController::class, 'updateStatus']);

        Route::get('/payments', [PaymentController::class, 'index']);
        Route::post('/payments', [PaymentController::class, 'store']);
        Route::patch('/payments/{payment}/mark-paid', [PaymentController::class, 'markPaid']);
    });
});

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\InventoryBatch;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\SalesOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;

class DashboardController extends Controller
{
    #[OA\Get(
        path: '/dashboard',
        summary: 'Obtener KPIs, alertas de stock/vencimiento y actividad reciente',
        security: [['sanctum' => []]],
        tags: ['Dashboard'],
        responses: [
            new OA\Response(response: 200, description: 'Resumen del ERP'),
        ]
    )]
    public function index(): JsonResponse
    {
        $totalSales = (float) SalesOrder::where('status', 'completed')->sum('total');
        $salesCount = SalesOrder::where('status', 'completed')->count();
        $totalPurchases = (float) PurchaseOrder::where('status', 'received')->sum('total');
        $pendingPurchases = PurchaseOrder::whereIn('status', ['draft', 'ordered'])->count();

        $productsCount = Product::where('is_active', true)->count();
        $customersCount = Customer::where('is_active', true)->count();
        $suppliersCount = Supplier::where('is_active', true)->count();

        $productsWithStock = Product::withSum('batches as total_stock', 'quantity')
            ->where('is_active', true)
            ->get();

        $lowStockProducts = $productsWithStock
            ->filter(fn (Product $p) => (int) ($p->total_stock ?? 0) <= $p->min_stock)
            ->values()
            ->map(fn (Product $p) => [
                'id' => $p->id,
                'sku' => $p->sku,
                'name' => $p->name,
                'total_stock' => (int) ($p->total_stock ?? 0),
                'min_stock' => $p->min_stock,
            ]);

        $expiringBatches = InventoryBatch::with(['product:id,sku,name', 'warehouse:id,name'])
            ->where('quantity', '>', 0)
            ->whereNotNull('expiration_date')
            ->whereDate('expiration_date', '<=', now()->addDays(45)->toDateString())
            ->orderBy('expiration_date')
            ->limit(10)
            ->get();

        $recentMovements = StockMovement::with(['product:id,sku,name', 'warehouse:id,name', 'user:id,name'])
            ->latest()
            ->limit(8)
            ->get();

        $recentSales = SalesOrder::with(['customer:id,name', 'user:id,name'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'kpis' => [
                'total_sales' => round($totalSales, 2),
                'sales_count' => $salesCount,
                'total_purchases' => round($totalPurchases, 2),
                'pending_purchases' => $pendingPurchases,
                'products_count' => $productsCount,
                'customers_count' => $customersCount,
                'suppliers_count' => $suppliersCount,
                'low_stock_count' => $lowStockProducts->count(),
                'expiring_batches_count' => $expiringBatches->count(),
            ],
            'low_stock_products' => $lowStockProducts,
            'expiring_batches' => $expiringBatches,
            'recent_movements' => $recentMovements,
            'recent_sales' => $recentSales,
        ]);
    }
}

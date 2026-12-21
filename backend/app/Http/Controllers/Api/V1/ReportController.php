<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\InventoryBatch;
use App\Models\Product;
use App\Models\Warehouse;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;

class ReportController extends Controller
{
    #[OA\Get(
        path: '/reports/inventory-valuation',
        summary: 'Obtener valorización de inventario por bodega y producto',
        security: [['sanctum' => []]],
        tags: ['Reportes'],
        responses: [new OA\Response(response: 200, description: 'Reporte de valorización')]
    )]
    public function inventoryValuation(): JsonResponse
    {
        $warehouses = Warehouse::withSum('batches as total_units', 'quantity')
            ->get()
            ->map(function (Warehouse $w) {
                $batches = InventoryBatch::where('warehouse_id', $w->id)
                    ->where('quantity', '>', 0)
                    ->get();

                $costValue = $batches->sum(fn (InventoryBatch $b) => $b->quantity * (float) $b->cost_price);

                return [
                    'id' => $w->id,
                    'code' => $w->code,
                    'name' => $w->name,
                    'total_units' => (int) ($w->total_units ?? 0),
                    'total_cost_value' => round($costValue, 2),
                ];
            });

        $products = Product::with('category:id,name')
            ->withSum('batches as total_stock', 'quantity')
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(function (Product $p) {
                $stock = (int) ($p->total_stock ?? 0);
                $costVal = round($stock * (float) $p->cost_price, 2);
                $saleVal = round($stock * (float) $p->sale_price, 2);

                return [
                    'id' => $p->id,
                    'sku' => $p->sku,
                    'name' => $p->name,
                    'category' => $p->category?->name,
                    'stock' => $stock,
                    'cost_price' => (float) $p->cost_price,
                    'sale_price' => (float) $p->sale_price,
                    'cost_valuation' => $costVal,
                    'retail_valuation' => $saleVal,
                    'potential_margin' => round($saleVal - $costVal, 2),
                ];
            });

        return response()->json([
            'warehouses' => $warehouses,
            'products' => $products,
            'totals' => [
                'total_units' => $products->sum('stock'),
                'total_cost_valuation' => round($products->sum('cost_valuation'), 2),
                'total_retail_valuation' => round($products->sum('retail_valuation'), 2),
            ],
        ]);
    }
}

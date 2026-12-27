<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\SalesOrder;
use App\Services\AuditService;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class SalesOrderController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService)
    {
    }

    #[OA\Get(
        path: '/sales-orders',
        summary: 'Listar ventas / facturas emitidas',
        security: [['sanctum' => []]],
        tags: ['Ventas'],
        responses: [new OA\Response(response: 200, description: 'Lista de ventas')]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = SalesOrder::with(['customer:id,name,tax_id', 'warehouse:id,name', 'user:id,name', 'items.product:id,sku,name']);

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        if ($dateFrom = $request->string('date_from')->toString()) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $request->string('date_to')->toString()) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        if ($request->has('page') || $request->has('per_page')) {
            $perPage = min(100, max(5, $request->integer('per_page', 15)));
            $paginator = $query->latest()->paginate($perPage);
            return response()->json([
                'data' => $paginator->items(),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
            ]);
        }

        return response()->json(['data' => $query->latest()->get()]);
    }

    #[OA\Post(
        path: '/sales-orders',
        summary: 'Registrar nueva venta con descuento automático de stock (FEFO) y Kardex',
        security: [['sanctum' => []]],
        tags: ['Ventas'],
        responses: [
            new OA\Response(response: 201, description: 'Venta completada'),
            new OA\Response(response: 422, description: 'Stock insuficiente o datos inválidos'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_id' => ['nullable', 'exists:customers,id'],
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'payment_method' => ['required', 'in:cash,card,transfer,credit'],
            'discount_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $order = DB::transaction(function () use ($data, $request) {
            $subtotal = 0;
            $taxAmount = 0;
            $discountTotal = (float) ($data['discount_amount'] ?? 0);

            $so = SalesOrder::create([
                'invoice_number' => 'FAC-' . now()->format('Ymd') . '-' . str_pad((string) (SalesOrder::max('id') + 1), 4, '0', STR_PAD_LEFT),
                'customer_id' => $data['customer_id'] ?? null,
                'warehouse_id' => $data['warehouse_id'],
                'user_id' => $request->user()->id,
                'status' => 'completed',
                'payment_method' => $data['payment_method'],
                'subtotal' => 0,
                'tax_amount' => 0,
                'discount_amount' => $discountTotal,
                'total' => 0,
                'notes' => $data['notes'] ?? null,
                'sold_at' => now(),
            ]);

            foreach ($data['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                $unitPrice = isset($item['unit_price']) ? (float) $item['unit_price'] : (float) $product->sale_price;
                $lineSubtotal = round($item['quantity'] * $unitPrice, 2);
                $lineTax = round($lineSubtotal * ($product->tax_rate / 100), 2);

                $batchId = $this->inventoryService->deductStock(
                    productId: $product->id,
                    warehouseId: $data['warehouse_id'],
                    quantity: $item['quantity'],
                    type: 'sale',
                    userId: $request->user()->id,
                    referenceType: SalesOrder::class,
                    referenceId: $so->id,
                    notes: "Venta {$so->invoice_number}",
                );

                $so->items()->create([
                    'product_id' => $product->id,
                    'batch_id' => $batchId,
                    'quantity' => $item['quantity'],
                    'unit_price' => $unitPrice,
                    'tax_rate' => $product->tax_rate,
                    'discount' => 0,
                    'subtotal' => $lineSubtotal,
                ]);

                $subtotal += $lineSubtotal;
                $taxAmount += $lineTax;
            }

            $total = max(0, round($subtotal + $taxAmount - $discountTotal, 2));

            $so->update([
                'subtotal' => $subtotal,
                'tax_amount' => $taxAmount,
                'total' => $total,
            ]);

            return $so->load(['customer:id,name,tax_id', 'warehouse:id,name', 'user:id,name', 'items.product:id,sku,name']);
        });

        AuditService::log('create', 'SalesOrder', $order->id, "Venta registrada: {$order->invoice_number} ($ {$order->total})", $request);

        return response()->json(['data' => $order], 201);
    }

    public function show(SalesOrder $salesOrder): JsonResponse
    {
        return response()->json([
            'data' => $salesOrder->load(['customer', 'warehouse', 'user:id,name', 'items.product', 'items.batch']),
        ]);
    }

    public function cancel(Request $request, SalesOrder $salesOrder): JsonResponse
    {
        if ($salesOrder->status === 'cancelled') {
            return response()->json(['message' => 'La venta ya está anulada.'], 422);
        }

        DB::transaction(function () use ($salesOrder, $request) {
            $salesOrder->load('items.batch');

            foreach ($salesOrder->items as $item) {
                $this->inventoryService->addStock(
                    productId: $item->product_id,
                    warehouseId: $salesOrder->warehouse_id,
                    quantity: $item->quantity,
                    type: 'in',
                    userId: $request->user()->id,
                    batchNumber: $item->batch?->batch_number,
                    expirationDate: $item->batch?->expiration_date?->format('Y-m-d'),
                    referenceType: SalesOrder::class,
                    referenceId: $salesOrder->id,
                    notes: "Anulación venta {$salesOrder->invoice_number}",
                );
            }

            $salesOrder->update(['status' => 'cancelled']);
        });

        AuditService::log('cancel', 'SalesOrder', $salesOrder->id, "Venta anulada: {$salesOrder->invoice_number}", $request);

        return response()->json(['data' => $salesOrder->fresh()]);
    }
}

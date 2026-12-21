<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class PurchaseOrderController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService)
    {
    }

    #[OA\Get(
        path: '/purchase-orders',
        summary: 'Listar órdenes de compra',
        security: [['sanctum' => []]],
        tags: ['Compras'],
        responses: [new OA\Response(response: 200, description: 'Lista de órdenes de compra')]
    )]
    public function index(): JsonResponse
    {
        $orders = PurchaseOrder::with(['supplier:id,name', 'warehouse:id,name', 'user:id,name', 'items.product:id,sku,name'])
            ->latest()
            ->get();

        return response()->json(['data' => $orders]);
    }

    #[OA\Post(
        path: '/purchase-orders',
        summary: 'Crear orden de compra',
        security: [['sanctum' => []]],
        tags: ['Compras'],
        responses: [new OA\Response(response: 201, description: 'Orden de compra creada')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'status' => ['nullable', 'in:draft,ordered'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
            'items.*.batch_number' => ['nullable', 'string', 'max:64'],
            'items.*.expiration_date' => ['nullable', 'date'],
        ]);

        $order = DB::transaction(function () use ($data, $request) {
            $subtotal = 0;
            $taxAmount = 0;
            $preparedItems = [];

            foreach ($data['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                $lineSubtotal = round($item['quantity'] * $item['unit_cost'], 2);
                $lineTax = round($lineSubtotal * ($product->tax_rate / 100), 2);
                $subtotal += $lineSubtotal;
                $taxAmount += $lineTax;

                $preparedItems[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'tax_rate' => $product->tax_rate,
                    'subtotal' => $lineSubtotal,
                    'batch_number' => $item['batch_number'] ?? null,
                    'expiration_date' => $item['expiration_date'] ?? null,
                ];
            }

            $po = PurchaseOrder::create([
                'order_number' => 'OC-' . now()->format('Ymd') . '-' . str_pad((string) (PurchaseOrder::max('id') + 1), 4, '0', STR_PAD_LEFT),
                'supplier_id' => $data['supplier_id'],
                'warehouse_id' => $data['warehouse_id'],
                'user_id' => $request->user()->id,
                'status' => $data['status'] ?? 'ordered',
                'subtotal' => $subtotal,
                'tax_amount' => $taxAmount,
                'total' => round($subtotal + $taxAmount, 2),
                'ordered_at' => now(),
                'notes' => $data['notes'] ?? null,
            ]);

            $po->items()->createMany($preparedItems);

            return $po->load(['supplier:id,name', 'warehouse:id,name', 'user:id,name', 'items.product:id,sku,name']);
        });

        return response()->json(['data' => $order], 201);
    }

    public function show(PurchaseOrder $purchaseOrder): JsonResponse
    {
        return response()->json([
            'data' => $purchaseOrder->load(['supplier', 'warehouse', 'user:id,name', 'items.product']),
        ]);
    }

    #[OA\Post(
        path: '/purchase-orders/{purchaseOrder}/receive',
        summary: 'Recibir mercadería de orden de compra e ingresar lotes al inventario',
        security: [['sanctum' => []]],
        tags: ['Compras'],
        responses: [new OA\Response(response: 200, description: 'Orden recibida e inventario actualizado')]
    )]
    public function receive(Request $request, PurchaseOrder $purchaseOrder): JsonResponse
    {
        if ($purchaseOrder->status === 'received') {
            return response()->json(['message' => 'Esta orden ya fue recibida.'], 422);
        }

        if ($purchaseOrder->status === 'cancelled') {
            return response()->json(['message' => 'No se puede recibir una orden cancelada.'], 422);
        }

        DB::transaction(function () use ($purchaseOrder, $request) {
            $purchaseOrder->load('items');

            foreach ($purchaseOrder->items as $item) {
                $this->inventoryService->addStock(
                    productId: $item->product_id,
                    warehouseId: $purchaseOrder->warehouse_id,
                    quantity: $item->quantity,
                    type: 'purchase',
                    userId: $request->user()->id,
                    batchNumber: $item->batch_number,
                    expirationDate: $item->expiration_date?->format('Y-m-d'),
                    costPrice: (float) $item->unit_cost,
                    referenceType: PurchaseOrder::class,
                    referenceId: $purchaseOrder->id,
                    notes: "Recepción orden {$purchaseOrder->order_number}",
                );
            }

            $purchaseOrder->update([
                'status' => 'received',
                'received_at' => now(),
            ]);
        });

        return response()->json([
            'data' => $purchaseOrder->fresh(['supplier:id,name', 'warehouse:id,name', 'user:id,name', 'items.product:id,sku,name']),
        ]);
    }

    public function cancel(PurchaseOrder $purchaseOrder): JsonResponse
    {
        if ($purchaseOrder->status === 'received') {
            return response()->json(['message' => 'No se puede cancelar una orden ya recibida.'], 422);
        }

        $purchaseOrder->update(['status' => 'cancelled']);

        return response()->json(['data' => $purchaseOrder]);
    }
}

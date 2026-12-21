<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class StockMovementController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService)
    {
    }

    #[OA\Get(
        path: '/stock-movements',
        summary: 'Consultar Kardex de movimientos de inventario',
        security: [['sanctum' => []]],
        tags: ['Inventario'],
        responses: [new OA\Response(response: 200, description: 'Historial de movimientos')]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = StockMovement::with([
            'product:id,sku,name',
            'warehouse:id,name',
            'batch:id,batch_number,expiration_date',
            'user:id,name',
        ]);

        if ($productId = $request->integer('product_id')) {
            $query->where('product_id', $productId);
        }

        if ($type = $request->string('type')->toString()) {
            $query->where('type', $type);
        }

        return response()->json([
            'data' => $query->latest()->limit(150)->get(),
        ]);
    }

    #[OA\Post(
        path: '/stock-movements/adjust',
        summary: 'Registrar ajuste manual de inventario (entrada o salida)',
        security: [['sanctum' => []]],
        tags: ['Inventario'],
        responses: [new OA\Response(response: 201, description: 'Ajuste registrado')]
    )]
    public function adjust(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'direction' => ['required', 'in:in,out'],
            'quantity' => ['required', 'integer', 'min:1'],
            'batch_number' => ['nullable', 'string', 'max:64'],
            'expiration_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        if ($data['direction'] === 'in') {
            $movement = $this->inventoryService->addStock(
                productId: $data['product_id'],
                warehouseId: $data['warehouse_id'],
                quantity: $data['quantity'],
                type: 'adjustment',
                userId: $request->user()->id,
                batchNumber: $data['batch_number'] ?? null,
                expirationDate: $data['expiration_date'] ?? null,
                referenceType: 'manual_adjustment',
                notes: $data['notes'] ?? 'Ajuste manual de entrada',
            );

            return response()->json(['data' => $movement], 201);
        }

        $this->inventoryService->deductStock(
            productId: $data['product_id'],
            warehouseId: $data['warehouse_id'],
            quantity: $data['quantity'],
            type: 'adjustment',
            userId: $request->user()->id,
            referenceType: 'manual_adjustment',
            notes: $data['notes'] ?? 'Ajuste manual de salida',
        );

        return response()->json(['message' => 'Ajuste de salida registrado correctamente.'], 201);
    }
}

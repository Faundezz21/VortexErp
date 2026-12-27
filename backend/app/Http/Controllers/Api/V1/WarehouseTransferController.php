<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\InventoryBatch;
use App\Models\WarehouseTransfer;
use App\Services\AuditService;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class WarehouseTransferController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService)
    {
    }

    #[OA\Get(
        path: '/warehouse-transfers',
        summary: 'Listar transferencias entre bodegas',
        security: [['sanctum' => []]],
        tags: ['Bodegas'],
        responses: [new OA\Response(response: 200, description: 'Lista de transferencias')]
    )]
    public function index(): JsonResponse
    {
        $transfers = WarehouseTransfer::with([
            'fromWarehouse:id,code,name',
            'toWarehouse:id,code,name',
            'product:id,sku,name',
            'user:id,name',
        ])->latest()->get();

        return response()->json(['data' => $transfers]);
    }

    #[OA\Post(
        path: '/warehouse-transfers',
        summary: 'Transferir stock entre bodegas con registro en Kardex',
        security: [['sanctum' => []]],
        tags: ['Bodegas'],
        responses: [
            new OA\Response(response: 201, description: 'Transferencia completada'),
            new OA\Response(response: 422, description: 'Stock insuficiente o bodegas iguales'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'from_warehouse_id' => ['required', 'exists:warehouses,id'],
            'to_warehouse_id' => ['required', 'exists:warehouses,id', 'different:from_warehouse_id'],
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $transfer = DB::transaction(function () use ($data, $request) {
            $transferNumber = 'TRF-' . now()->format('Ymd') . '-' . str_pad((string) (WarehouseTransfer::max('id') + 1), 4, '0', STR_PAD_LEFT);

            $primaryBatchId = $this->inventoryService->deductStock(
                productId: $data['product_id'],
                warehouseId: $data['from_warehouse_id'],
                quantity: $data['quantity'],
                type: 'out',
                userId: $request->user()->id,
                referenceType: WarehouseTransfer::class,
                notes: "Transferencia {$transferNumber} hacia bodega #{$data['to_warehouse_id']}",
            );

            $sourceBatch = $primaryBatchId ? InventoryBatch::find($primaryBatchId) : null;

            $this->inventoryService->addStock(
                productId: $data['product_id'],
                warehouseId: $data['to_warehouse_id'],
                quantity: $data['quantity'],
                type: 'in',
                userId: $request->user()->id,
                batchNumber: $sourceBatch?->batch_number,
                expirationDate: $sourceBatch?->expiration_date?->format('Y-m-d'),
                costPrice: $sourceBatch ? (float) $sourceBatch->cost_price : null,
                referenceType: WarehouseTransfer::class,
                notes: "Recepción transferencia {$transferNumber} desde bodega #{$data['from_warehouse_id']}",
            );

            $record = WarehouseTransfer::create([
                'transfer_number' => $transferNumber,
                'from_warehouse_id' => $data['from_warehouse_id'],
                'to_warehouse_id' => $data['to_warehouse_id'],
                'product_id' => $data['product_id'],
                'user_id' => $request->user()->id,
                'quantity' => $data['quantity'],
                'status' => 'completed',
                'notes' => $data['notes'] ?? null,
            ]);

            return $record->load(['fromWarehouse:id,code,name', 'toWarehouse:id,code,name', 'product:id,sku,name', 'user:id,name']);
        });

        AuditService::log('transfer', 'WarehouseTransfer', $transfer->id, "Traslado {$transfer->transfer_number} ({$transfer->quantity} uds)", $request);

        return response()->json(['data' => $transfer], 201);
    }
}

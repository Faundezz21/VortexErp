<?php

namespace App\Services;

use App\Models\InventoryBatch;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    public function getAvailableStock(int $productId, ?int $warehouseId = null): int
    {
        $query = InventoryBatch::where('product_id', $productId)->where('quantity', '>', 0);

        if ($warehouseId !== null) {
            $query->where('warehouse_id', $warehouseId);
        }

        return (int) $query->sum('quantity');
    }

    /**
     * Add stock into a specific batch (or GENERAL batch) and record a Kardex movement.
     */
    public function addStock(
        int $productId,
        int $warehouseId,
        int $quantity,
        string $type,
        int $userId,
        ?string $batchNumber = null,
        ?string $expirationDate = null,
        ?float $costPrice = null,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $notes = null,
    ): StockMovement {
        if ($quantity <= 0) {
            throw ValidationException::withMessages(['quantity' => ['La cantidad debe ser mayor a 0.']]);
        }

        return DB::transaction(function () use (
            $productId,
            $warehouseId,
            $quantity,
            $type,
            $userId,
            $batchNumber,
            $expirationDate,
            $costPrice,
            $referenceType,
            $referenceId,
            $notes
        ) {
            $product = Product::findOrFail($productId);
            $resolvedBatchNumber = $batchNumber ?: ($product->track_batches ? 'LOT-' . now()->format('Ymd-His') : 'GENERAL');

            $batch = InventoryBatch::where('product_id', $productId)
                ->where('warehouse_id', $warehouseId)
                ->where('batch_number', $resolvedBatchNumber)
                ->lockForUpdate()
                ->first();

            if ($batch) {
                $batch->quantity += $quantity;
                if ($expirationDate) {
                    $batch->expiration_date = $expirationDate;
                }
                if ($costPrice !== null) {
                    $batch->cost_price = $costPrice;
                }
                $batch->save();
            } else {
                $batch = InventoryBatch::create([
                    'product_id' => $productId,
                    'warehouse_id' => $warehouseId,
                    'batch_number' => $resolvedBatchNumber,
                    'expiration_date' => $expirationDate,
                    'quantity' => $quantity,
                    'cost_price' => $costPrice ?? $product->cost_price,
                ]);
            }

            $balanceAfter = $this->getAvailableStock($productId, $warehouseId);

            return StockMovement::create([
                'product_id' => $productId,
                'warehouse_id' => $warehouseId,
                'batch_id' => $batch->id,
                'user_id' => $userId,
                'type' => $type,
                'quantity' => $quantity,
                'balance_after' => $balanceAfter,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'notes' => $notes,
            ]);
        });
    }

    /**
     * Deduct stock using FEFO (First Expired, First Out) and record Kardex movements.
     * Returns the primary batch_id used.
     */
    public function deductStock(
        int $productId,
        int $warehouseId,
        int $quantity,
        string $type,
        int $userId,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $notes = null,
    ): ?int {
        if ($quantity <= 0) {
            throw ValidationException::withMessages(['quantity' => ['La cantidad debe ser mayor a 0.']]);
        }

        return DB::transaction(function () use (
            $productId,
            $warehouseId,
            $quantity,
            $type,
            $userId,
            $referenceType,
            $referenceId,
            $notes
        ) {
            $product = Product::findOrFail($productId);

            $batches = InventoryBatch::where('product_id', $productId)
                ->where('warehouse_id', $warehouseId)
                ->where('quantity', '>', 0)
                ->orderByRaw('CASE WHEN expiration_date IS NULL THEN 1 ELSE 0 END ASC')
                ->orderBy('expiration_date', 'asc')
                ->orderBy('id', 'asc')
                ->lockForUpdate()
                ->get();

            $totalAvailable = (int) $batches->sum('quantity');

            if ($totalAvailable < $quantity) {
                throw ValidationException::withMessages([
                    'items' => ["Stock insuficiente para {$product->name} (disponible: {$totalAvailable}, solicitado: {$quantity})."],
                ]);
            }

            $remaining = $quantity;
            $primaryBatchId = null;

            foreach ($batches as $batch) {
                if ($remaining <= 0) {
                    break;
                }

                $deduct = min($batch->quantity, $remaining);
                $batch->quantity -= $deduct;
                $batch->save();

                if ($primaryBatchId === null) {
                    $primaryBatchId = $batch->id;
                }

                $remaining -= $deduct;
                $balanceAfter = $this->getAvailableStock($productId, $warehouseId);

                StockMovement::create([
                    'product_id' => $productId,
                    'warehouse_id' => $warehouseId,
                    'batch_id' => $batch->id,
                    'user_id' => $userId,
                    'type' => $type,
                    'quantity' => -$deduct,
                    'balance_after' => $balanceAfter,
                    'reference_type' => $referenceType,
                    'reference_id' => $referenceId,
                    'notes' => $notes,
                ]);
            }

            return $primaryBatchId;
        });
    }
}

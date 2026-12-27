<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Customer;
use App\Models\InventoryBatch;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Warehouse;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ErpWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_full_erp_purchase_fefo_sale_and_kardex_workflow(): void
    {
        $user = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // 1. Login via Sanctum
        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@test.com',
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()->assertJsonStructure(['token', 'user']);
        $token = $loginResponse->json('token');
        $headers = ['Authorization' => "Bearer {$token}"];

        // 2. Setup master data
        $category = Category::create(['name' => 'Analgésicos', 'slug' => 'analgesicos']);
        $warehouse = Warehouse::create(['code' => 'BOD-01', 'name' => 'Central', 'is_default' => true]);
        $supplier = Supplier::create(['name' => 'Droguería Test']);
        $customer = Customer::create(['name' => 'Cliente Test']);

        $productRes = $this->postJson('/api/v1/products', [
            'category_id' => $category->id,
            'sku' => 'TEST-001',
            'name' => 'Paracetamol 500mg',
            'unit' => 'box',
            'cost_price' => 2.00,
            'sale_price' => 5.00,
            'tax_rate' => 19.00,
            'min_stock' => 5,
            'track_batches' => true,
        ], $headers);

        $productRes->assertCreated();
        $productId = $productRes->json('data.id');

        // 3. Create & Receive Purchase Order with two batches (Batch A expires sooner than Batch B)
        $poRes = $this->postJson('/api/v1/purchase-orders', [
            'supplier_id' => $supplier->id,
            'warehouse_id' => $warehouse->id,
            'items' => [
                [
                    'product_id' => $productId,
                    'quantity' => 5,
                    'unit_cost' => 2.00,
                    'batch_number' => 'LOT-SOON',
                    'expiration_date' => now()->addDays(15)->toDateString(),
                ],
                [
                    'product_id' => $productId,
                    'quantity' => 10,
                    'unit_cost' => 2.00,
                    'batch_number' => 'LOT-LATER',
                    'expiration_date' => now()->addMonths(12)->toDateString(),
                ],
            ],
        ], $headers);

        $poRes->assertCreated();
        $poId = $poRes->json('data.id');

        $receiveRes = $this->postJson("/api/v1/purchase-orders/{$poId}/receive", [], $headers);
        $receiveRes->assertOk()->assertJsonPath('data.status', 'received');

        // 4. Create Sales Order for 7 units -> must deduct 5 from LOT-SOON and 2 from LOT-LATER (FEFO)
        $saleRes = $this->postJson('/api/v1/sales-orders', [
            'customer_id' => $customer->id,
            'warehouse_id' => $warehouse->id,
            'payment_method' => 'card',
            'items' => [
                ['product_id' => $productId, 'quantity' => 7],
            ],
        ], $headers);

        $saleRes->assertCreated()->assertJsonPath('data.status', 'completed');

        $soonBatch = InventoryBatch::where('batch_number', 'LOT-SOON')->first();
        $laterBatch = InventoryBatch::where('batch_number', 'LOT-LATER')->first();

        $this->assertSame(0, $soonBatch->quantity);
        $this->assertSame(8, $laterBatch->quantity);

        // 5. Reject sale when stock is insufficient
        $failSale = $this->postJson('/api/v1/sales-orders', [
            'customer_id' => $customer->id,
            'warehouse_id' => $warehouse->id,
            'payment_method' => 'cash',
            'items' => [
                ['product_id' => $productId, 'quantity' => 50],
            ],
        ], $headers);

        $failSale->assertStatus(422);

        // 6. Verify Dashboard, Kardex, Transfers, Shipments & Valuation Report
        $this->getJson('/api/v1/dashboard', $headers)->assertOk()->assertJsonStructure(['kpis']);
        $this->getJson('/api/v1/stock-movements', $headers)->assertOk();
        $this->getJson('/api/v1/reports/inventory-valuation', $headers)
            ->assertOk()
            ->assertJsonStructure(['warehouses', 'products', 'totals']);

        $hub = Warehouse::create(['code' => 'HUB-02', 'name' => 'Hub Norte']);
        $this->postJson('/api/v1/warehouse-transfers', [
            'from_warehouse_id' => $warehouse->id,
            'to_warehouse_id' => $hub->id,
            'product_id' => $productId,
            'quantity' => 3,
        ], $headers)->assertCreated();

        $saleId = $saleRes->json('data.id');
        $shipRes = $this->postJson('/api/v1/shipments', [
            'sales_order_id' => $saleId,
            'warehouse_id' => $warehouse->id,
            'carrier' => 'Flota Propia',
            'destination_address' => 'Ruta 5 Sur Km 18',
        ], $headers)->assertCreated();

        $this->patchJson('/api/v1/shipments/' . $shipRes->json('data.id') . '/status', [
            'status' => 'delivered',
        ], $headers)->assertOk()->assertJsonPath('data.status', 'delivered');

        // 7. Verify Fleet & Treasury endpoints
        $vehRes = $this->postJson('/api/v1/vehicles', [
            'plate' => 'TEST-99',
            'brand_model' => 'Isuzu NPR',
            'type' => 'Camión',
            'capacity_kg' => 5000,
        ], $headers)->assertCreated();

        $this->patchJson('/api/v1/vehicles/' . $vehRes->json('data.id') . '/status', [
            'status' => 'in_route',
        ], $headers)->assertOk()->assertJsonPath('data.status', 'in_route');

        $payRes = $this->postJson('/api/v1/payments', [
            'type' => 'receivable',
            'party_name' => 'Cliente Test',
            'amount' => 150.00,
            'payment_method' => 'transfer',
            'status' => 'pending',
        ], $headers)->assertCreated();

        $this->patchJson('/api/v1/payments/' . $payRes->json('data.id') . '/mark-paid', [], $headers)
            ->assertOk()
            ->assertJsonPath('data.status', 'paid');

        // 8. Verify Audit Logs & Pagination
        $this->getJson('/api/v1/audit-logs?per_page=10', $headers)
            ->assertOk()
            ->assertJsonStructure(['data', 'meta' => ['current_page', 'last_page', 'total']]);

        $this->getJson('/api/v1/products?per_page=5', $headers)
            ->assertOk()
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_rbac_restricts_cashier_and_viewer_actions(): void
    {
        $category = Category::create(['name' => 'Cat RBAC', 'slug' => 'cat-rbac']);

        $cashier = User::create([
            'name' => 'Cajero Test',
            'email' => 'cashier@test.com',
            'password' => Hash::make('password123'),
            'role' => 'cashier',
            'is_active' => true,
        ]);

        $this->actingAs($cashier, 'sanctum')
            ->postJson('/api/v1/products', [
                'category_id' => $category->id,
                'sku' => 'FORBIDDEN-1',
                'name' => 'No permitido',
                'unit' => 'unit',
                'cost_price' => 1,
                'sale_price' => 2,
            ])
            ->assertStatus(403);

        $this->actingAs($cashier, 'sanctum')
            ->getJson('/api/v1/audit-logs')
            ->assertStatus(403);

        $viewer = User::create([
            'name' => 'Viewer Test',
            'email' => 'viewer@test.com',
            'password' => Hash::make('password123'),
            'role' => 'viewer',
            'is_active' => true,
        ]);

        $this->actingAs($viewer, 'sanctum')
            ->postJson('/api/v1/customers', ['name' => 'No permitido'])
            ->assertStatus(403);
    }
}

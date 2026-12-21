<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\InventoryBatch;
use App\Models\Payment;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use App\Models\Shipment;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Warehouse;
use App\Models\WarehouseTransfer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@vortexerp.com'],
            [
                'name' => 'Carlos Mendoza',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'phone' => '+56 9 8123 4567',
                'is_active' => true,
            ]
        );

        $manager = User::updateOrCreate(
            ['email' => 'manager@vortexerp.com'],
            [
                'name' => 'Laura Gómez',
                'password' => Hash::make('password123'),
                'role' => 'manager',
                'phone' => '+56 9 8234 5678',
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'cajero@vortexerp.com'],
            [
                'name' => 'Mateo Silva',
                'password' => Hash::make('password123'),
                'role' => 'cashier',
                'phone' => '+56 9 8345 6789',
                'is_active' => true,
            ]
        );

        $mainWarehouse = Warehouse::updateOrCreate(
            ['code' => 'CD-01'],
            [
                'name' => 'Centro de Distribución Central',
                'address' => 'Parque Logístico ENEA, Módulo 14',
                'is_default' => true,
                'is_active' => true,
            ]
        );

        $hubWarehouse = Warehouse::updateOrCreate(
            ['code' => 'HUB-02'],
            [
                'name' => 'Hub Puerto Norte',
                'address' => 'Terminal Portuario, Bodega 7',
                'is_default' => false,
                'is_active' => true,
            ]
        );

        $categories = [
            ['name' => 'Embalaje y Paletización', 'slug' => 'embalaje-paletizacion', 'description' => 'Pallets, film stretch, cajas y zunchos'],
            ['name' => 'Manejo de Carga', 'slug' => 'manejo-carga', 'description' => 'Transpaletas, carros y equipos de bodega'],
            ['name' => 'Trazabilidad y RFID', 'slug' => 'trazabilidad-rfid', 'description' => 'Lectores, etiquetas térmicas y precintos'],
            ['name' => 'Cadena de Frío', 'slug' => 'cadena-frio', 'description' => 'Insumos térmicos y perecibles con lote/vencimiento'],
            ['name' => 'Seguridad Industrial', 'slug' => 'seguridad-industrial', 'description' => 'EPP, señalética y protección de bodega'],
        ];

        $catMap = [];
        foreach ($categories as $cat) {
            $catMap[$cat['slug']] = Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        $supplier1 = Supplier::updateOrCreate(
            ['tax_id' => '76.123.456-7'],
            [
                'name' => 'LogiPack Industrial S.A.',
                'contact_name' => 'Roberto Fuentes',
                'email' => 'ventas@logipack.cl',
                'phone' => '+56 2 2450 1100',
                'address' => 'Parque Industrial Lo Boza 880',
                'payment_terms_days' => 30,
                'is_active' => true,
            ]
        );

        Supplier::updateOrCreate(
            ['tax_id' => '96.889.120-3'],
            [
                'name' => 'Tecnología RFID & Carga Ltda.',
                'contact_name' => 'Elena Rojas',
                'email' => 'pedidos@rfidcarga.cl',
                'phone' => '+56 2 2780 9900',
                'address' => 'Av. Vicuña Mackenna 4100',
                'payment_terms_days' => 45,
                'is_active' => true,
            ]
        );

        $customer1 = Customer::updateOrCreate(
            ['tax_id' => '77.456.789-1'],
            [
                'name' => 'Transportes Cordillera SpA',
                'email' => 'operaciones@cordilleracargo.cl',
                'phone' => '+56 2 2900 3300',
                'address' => 'Ruta 5 Sur Km 18, San Bernardo',
                'credit_limit' => 8500.00,
                'is_active' => true,
            ]
        );

        $customer2 = Customer::updateOrCreate(
            ['tax_id' => '78.234.567-8'],
            [
                'name' => 'Distribuidora Pacífico S.A.',
                'email' => 'abastecimiento@pacificodist.cl',
                'phone' => '+56 9 7766 5544',
                'address' => 'Av. Américo Vespucio 1920',
                'credit_limit' => 4200.00,
                'is_active' => true,
            ]
        );

        $productsData = [
            [
                'category_id' => $catMap['embalaje-paletizacion']->id,
                'sku' => 'EMB-001',
                'barcode' => '7809001000011',
                'name' => 'Pallet Europeo Certificado 120x80cm',
                'description' => 'Pallet de madera tratada NIMF-15 capacidad 1500kg',
                'unit' => 'unit',
                'cost_price' => 14.50,
                'sale_price' => 22.00,
                'tax_rate' => 19.00,
                'min_stock' => 40,
                'track_batches' => true,
                'requires_prescription' => false,
                'batch' => 'LOT-PAL-26A',
                'expiry' => null,
                'qty' => 160,
            ],
            [
                'category_id' => $catMap['embalaje-paletizacion']->id,
                'sku' => 'EMB-002',
                'barcode' => '7809001000028',
                'name' => 'Film Stretch Paletizable 50cm x 300m',
                'description' => 'Bobina de polietileno 23 micras alta resistencia',
                'unit' => 'box',
                'cost_price' => 6.20,
                'sale_price' => 11.50,
                'tax_rate' => 19.00,
                'min_stock' => 25,
                'track_batches' => true,
                'requires_prescription' => false,
                'batch' => 'LOT-FLM-26B',
                'expiry' => now()->addMonths(18)->toDateString(),
                'qty' => 75,
            ],
            [
                'category_id' => $catMap['trazabilidad-rfid']->id,
                'sku' => 'TRZ-001',
                'barcode' => '7809001000035',
                'name' => 'Lector Código Barras 2D Industrial Bluetooth',
                'description' => 'Escáner IP65 con base de carga para picking',
                'unit' => 'unit',
                'cost_price' => 85.00,
                'sale_price' => 139.00,
                'tax_rate' => 19.00,
                'min_stock' => 10,
                'track_batches' => true,
                'requires_prescription' => false,
                'batch' => 'SER-2026-R1',
                'expiry' => null,
                'qty' => 6, // Low stock alert
            ],
            [
                'category_id' => $catMap['trazabilidad-rfid']->id,
                'sku' => 'TRZ-002',
                'barcode' => '7809001000042',
                'name' => 'Etiquetas Térmicas 100x150mm (Rollo x 1000)',
                'description' => 'Etiqueta adhesiva para guías de despacho y courier',
                'unit' => 'pack',
                'cost_price' => 4.80,
                'sale_price' => 9.90,
                'tax_rate' => 19.00,
                'min_stock' => 20,
                'track_batches' => true,
                'requires_prescription' => false,
                'batch' => 'LOT-ETQ-26C',
                'expiry' => now()->addMonths(24)->toDateString(),
                'qty' => 90,
            ],
            [
                'category_id' => $catMap['cadena-frio']->id,
                'sku' => 'FRIO-001',
                'barcode' => '7809001000059',
                'name' => 'Gel Pack Refrigerante -18°C (Caja x 24)',
                'description' => 'Acumulador térmico reutilizable para transporte refrigerado',
                'unit' => 'box',
                'cost_price' => 18.00,
                'sale_price' => 32.50,
                'tax_rate' => 19.00,
                'min_stock' => 15,
                'track_batches' => true,
                'requires_prescription' => true, // Carga controlada / especial
                'batch' => 'LOT-FRIO-26D',
                'expiry' => now()->addDays(25)->toDateString(), // Expiring soon alert
                'qty' => 34,
            ],
            [
                'category_id' => $catMap['manejo-carga']->id,
                'sku' => 'CRG-001',
                'barcode' => '7809001000066',
                'name' => 'Transpaleta Manual Hidráulica 2500kg',
                'description' => 'Ruedas de poliuretano, horquillas 1150mm',
                'unit' => 'unit',
                'cost_price' => 240.00,
                'sale_price' => 380.00,
                'tax_rate' => 19.00,
                'min_stock' => 5,
                'track_batches' => false,
                'requires_prescription' => false,
                'batch' => 'GENERAL',
                'expiry' => null,
                'qty' => 3, // Low stock alert
            ],
        ];

        $products = [];
        foreach ($productsData as $pData) {
            $batchNum = $pData['batch'];
            $expiry = $pData['expiry'];
            $qty = $pData['qty'];
            unset($pData['batch'], $pData['expiry'], $pData['qty']);

            $product = Product::updateOrCreate(['sku' => $pData['sku']], $pData);
            $products[] = $product;

            $batch = InventoryBatch::updateOrCreate(
                [
                    'product_id' => $product->id,
                    'warehouse_id' => $mainWarehouse->id,
                    'batch_number' => $batchNum,
                ],
                [
                    'expiration_date' => $expiry,
                    'quantity' => $qty,
                    'cost_price' => $product->cost_price,
                ]
            );

            if (StockMovement::where('product_id', $product->id)->count() === 0) {
                StockMovement::create([
                    'product_id' => $product->id,
                    'warehouse_id' => $mainWarehouse->id,
                    'batch_id' => $batch->id,
                    'user_id' => $admin->id,
                    'type' => 'in',
                    'quantity' => $qty,
                    'balance_after' => $qty,
                    'reference_type' => 'initial_seed',
                    'reference_id' => null,
                    'notes' => 'Ingreso inicial Centro de Distribución',
                ]);
            }
        }

        if (PurchaseOrder::count() === 0) {
            $po = PurchaseOrder::create([
                'order_number' => 'OC-2026-0001',
                'supplier_id' => $supplier1->id,
                'warehouse_id' => $mainWarehouse->id,
                'user_id' => $manager->id,
                'status' => 'received',
                'subtotal' => 2320.00,
                'tax_amount' => 440.80,
                'total' => 2760.80,
                'ordered_at' => now()->subDays(5),
                'received_at' => now()->subDays(3),
                'notes' => 'Reposición mensual de pallets CD Central',
            ]);

            PurchaseOrderItem::create([
                'purchase_order_id' => $po->id,
                'product_id' => $products[0]->id,
                'quantity' => 160,
                'unit_cost' => 14.50,
                'tax_rate' => 19.00,
                'subtotal' => 2320.00,
                'batch_number' => 'LOT-PAL-26A',
                'expiration_date' => null,
            ]);
        }

        if (SalesOrder::count() === 0) {
            $so1 = SalesOrder::create([
                'invoice_number' => 'FAC-2026-0001',
                'customer_id' => $customer1->id,
                'warehouse_id' => $mainWarehouse->id,
                'user_id' => $admin->id,
                'status' => 'completed',
                'payment_method' => 'transfer',
                'subtotal' => 440.00,
                'tax_amount' => 83.60,
                'discount_amount' => 0,
                'total' => 523.60,
                'sold_at' => now()->subDays(2),
                'notes' => 'Despacho de pallets a ruta sur',
            ]);

            SalesOrderItem::create([
                'sales_order_id' => $so1->id,
                'product_id' => $products[0]->id,
                'quantity' => 20,
                'unit_price' => 22.00,
                'tax_rate' => 19.00,
                'discount' => 0,
                'subtotal' => 440.00,
            ]);

            $so2 = SalesOrder::create([
                'invoice_number' => 'FAC-2026-0002',
                'customer_id' => $customer2->id,
                'warehouse_id' => $mainWarehouse->id,
                'user_id' => $admin->id,
                'status' => 'completed',
                'payment_method' => 'credit',
                'subtotal' => 195.00,
                'tax_amount' => 37.05,
                'discount_amount' => 0,
                'total' => 232.05,
                'sold_at' => now()->subDay(),
                'notes' => 'Insumos de cadena de frío',
            ]);

            SalesOrderItem::create([
                'sales_order_id' => $so2->id,
                'product_id' => $products[4]->id,
                'quantity' => 6,
                'unit_price' => 32.50,
                'tax_rate' => 19.00,
                'discount' => 0,
                'subtotal' => 195.00,
            ]);

            if (Shipment::count() === 0) {
                Shipment::create([
                    'tracking_number' => 'GUA-2026-0001',
                    'sales_order_id' => $so1->id,
                    'warehouse_id' => $mainWarehouse->id,
                    'carrier' => 'Flota Propia Vortex',
                    'driver_name' => 'Jorge Paredes',
                    'vehicle_plate' => 'KRTW-45',
                    'destination_address' => 'Ruta 5 Sur Km 18, San Bernardo',
                    'status' => 'in_transit',
                    'dispatched_at' => now()->subDay(),
                    'notes' => 'Entrega con grúa horquilla en destino',
                ]);

                Shipment::create([
                    'tracking_number' => 'GUA-2026-0002',
                    'sales_order_id' => $so2->id,
                    'warehouse_id' => $mainWarehouse->id,
                    'carrier' => 'Transporte Frío Express',
                    'driver_name' => 'Andrés Morales',
                    'vehicle_plate' => 'LPZX-88',
                    'destination_address' => 'Av. Américo Vespucio 1920',
                    'status' => 'preparing',
                    'notes' => 'Mantener cadena de frío -18C',
                ]);
            }

            if (WarehouseTransfer::count() === 0) {
                WarehouseTransfer::create([
                    'transfer_number' => 'TRF-2026-0001',
                    'from_warehouse_id' => $mainWarehouse->id,
                    'to_warehouse_id' => $hubWarehouse->id,
                    'product_id' => $products[0]->id,
                    'user_id' => $manager->id,
                    'quantity' => 15,
                    'status' => 'completed',
                    'notes' => 'Abastecimiento inicial Hub Puerto Norte',
                ]);
            }
        }

        if (Vehicle::count() === 0) {
            Vehicle::create([
                'plate' => 'KRTW-45',
                'brand_model' => 'Mercedes-Benz Atego 1726',
                'type' => 'Camión',
                'capacity_kg' => 8500,
                'driver_name' => 'Jorge Paredes',
                'status' => 'in_route',
            ]);
            Vehicle::create([
                'plate' => 'LPZX-88',
                'brand_model' => 'Hyundai Mighty EX8 Refrigerado',
                'type' => 'Furgón Frío',
                'capacity_kg' => 4500,
                'driver_name' => 'Andrés Morales',
                'status' => 'available',
            ]);
            Vehicle::create([
                'plate' => 'BRTV-19',
                'brand_model' => 'Peugeot Boxer Cargo',
                'type' => 'Furgón',
                'capacity_kg' => 1500,
                'driver_name' => 'Felipe Díaz',
                'status' => 'maintenance',
            ]);
        }

        if (Payment::count() === 0) {
            Payment::create([
                'payment_number' => 'COB-2026-0001',
                'type' => 'receivable',
                'party_name' => $customer1->name,
                'reference_doc' => 'FAC-2026-0001',
                'amount' => 523.60,
                'payment_method' => 'transfer',
                'status' => 'paid',
                'paid_at' => now()->subDays(2),
                'user_id' => $admin->id,
                'notes' => 'Transferencia confirmada',
            ]);
            Payment::create([
                'payment_number' => 'COB-2026-0002',
                'type' => 'receivable',
                'party_name' => $customer2->name,
                'reference_doc' => 'FAC-2026-0002',
                'amount' => 232.05,
                'payment_method' => 'credit',
                'status' => 'pending',
                'user_id' => $admin->id,
                'notes' => 'Factura a 30 días',
            ]);
            Payment::create([
                'payment_number' => 'PAG-2026-0001',
                'type' => 'payable',
                'party_name' => $supplier1->name,
                'reference_doc' => 'OC-2026-0001',
                'amount' => 2760.80,
                'payment_method' => 'transfer',
                'status' => 'paid',
                'paid_at' => now()->subDays(3),
                'user_id' => $manager->id,
                'notes' => 'Pago reposición pallets',
            ]);
        }
    }
}

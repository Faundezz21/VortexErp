<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Shipment;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ShipmentController extends Controller
{
    #[OA\Get(
        path: '/shipments',
        summary: 'Listar guías de despacho y envíos logísticos',
        security: [['sanctum' => []]],
        tags: ['Logística'],
        responses: [new OA\Response(response: 200, description: 'Lista de guías de despacho')]
    )]
    public function index(): JsonResponse
    {
        $shipments = Shipment::with([
            'salesOrder:id,invoice_number,customer_id,total',
            'salesOrder.customer:id,name',
            'warehouse:id,code,name',
        ])->latest()->get();

        return response()->json(['data' => $shipments]);
    }

    #[OA\Post(
        path: '/shipments',
        summary: 'Crear guía de despacho para una orden de venta',
        security: [['sanctum' => []]],
        tags: ['Logística'],
        responses: [new OA\Response(response: 201, description: 'Guía de despacho creada')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'sales_order_id' => ['required', 'exists:sales_orders,id'],
            'warehouse_id' => ['required', 'exists:warehouses,id'],
            'carrier' => ['required', 'string', 'max:255'],
            'driver_name' => ['nullable', 'string', 'max:255'],
            'vehicle_plate' => ['nullable', 'string', 'max:32'],
            'destination_address' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $data['tracking_number'] = 'GUA-' . now()->format('Ymd') . '-' . str_pad((string) (Shipment::max('id') + 1), 4, '0', STR_PAD_LEFT);
        $data['status'] = 'preparing';

        $shipment = Shipment::create($data);
        $shipment->load(['salesOrder:id,invoice_number,customer_id,total', 'salesOrder.customer:id,name', 'warehouse:id,code,name']);

        AuditService::log('create', 'Shipment', $shipment->id, "Guía emitida: {$shipment->tracking_number}", $request);

        return response()->json(['data' => $shipment], 201);
    }

    #[OA\Patch(
        path: '/shipments/{shipment}/status',
        summary: 'Actualizar estado de envío (preparing, in_transit, delivered)',
        security: [['sanctum' => []]],
        tags: ['Logística'],
        responses: [new OA\Response(response: 200, description: 'Estado actualizado')]
    )]
    public function updateStatus(Request $request, Shipment $shipment): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:preparing,in_transit,delivered'],
        ]);

        $updates = ['status' => $data['status']];
        if ($data['status'] === 'in_transit' && ! $shipment->dispatched_at) {
            $updates['dispatched_at'] = now();
        }
        if ($data['status'] === 'delivered') {
            $updates['dispatched_at'] = $shipment->dispatched_at ?? now();
            $updates['delivered_at'] = now();
        }

        $shipment->update($updates);

        AuditService::log('status', 'Shipment', $shipment->id, "Guía {$shipment->tracking_number} -> {$data['status']}", $request);

        return response()->json([
            'data' => $shipment->fresh(['salesOrder:id,invoice_number,customer_id,total', 'salesOrder.customer:id,name', 'warehouse:id,code,name']),
        ]);
    }
}

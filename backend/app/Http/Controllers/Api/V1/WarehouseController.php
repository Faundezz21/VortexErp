<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class WarehouseController extends Controller
{
    #[OA\Get(
        path: '/warehouses',
        summary: 'Listar bodegas / sucursales',
        security: [['sanctum' => []]],
        tags: ['Inventario'],
        responses: [new OA\Response(response: 200, description: 'Lista de bodegas')]
    )]
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Warehouse::orderByDesc('is_default')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:32', 'unique:warehouses,code'],
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'is_default' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $warehouse = Warehouse::create($data);

        return response()->json(['data' => $warehouse], 201);
    }

    public function update(Request $request, Warehouse $warehouse): JsonResponse
    {
        $data = $request->validate([
            'code' => ['sometimes', 'required', 'string', 'max:32', 'unique:warehouses,code,' . $warehouse->id],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'is_default' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $warehouse->update($data);

        return response()->json(['data' => $warehouse]);
    }
}

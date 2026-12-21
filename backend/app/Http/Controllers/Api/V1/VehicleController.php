<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class VehicleController extends Controller
{
    #[OA\Get(
        path: '/vehicles',
        summary: 'Listar flota de vehículos logísticos',
        security: [['sanctum' => []]],
        tags: ['Flota'],
        responses: [new OA\Response(response: 200, description: 'Lista de vehículos')]
    )]
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Vehicle::orderBy('plate')->get(),
        ]);
    }

    #[OA\Post(
        path: '/vehicles',
        summary: 'Registrar vehículo en la flota',
        security: [['sanctum' => []]],
        tags: ['Flota'],
        responses: [new OA\Response(response: 201, description: 'Vehículo creado')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'plate' => ['required', 'string', 'max:32', 'unique:vehicles,plate'],
            'brand_model' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', 'max:64'],
            'capacity_kg' => ['required', 'integer', 'min:100'],
            'driver_name' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'in:available,in_route,maintenance'],
        ]);

        return response()->json(['data' => Vehicle::create($data)], 201);
    }

    #[OA\Patch(
        path: '/vehicles/{vehicle}/status',
        summary: 'Actualizar estado operativo del vehículo',
        security: [['sanctum' => []]],
        tags: ['Flota'],
        responses: [new OA\Response(response: 200, description: 'Estado actualizado')]
    )]
    public function updateStatus(Request $request, Vehicle $vehicle): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:available,in_route,maintenance'],
        ]);

        $vehicle->update($data);

        return response()->json(['data' => $vehicle]);
    }
}

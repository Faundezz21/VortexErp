<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class SupplierController extends Controller
{
    #[OA\Get(
        path: '/suppliers',
        summary: 'Listar proveedores',
        security: [['sanctum' => []]],
        tags: ['Proveedores'],
        responses: [new OA\Response(response: 200, description: 'Lista de proveedores')]
    )]
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Supplier::withCount('purchaseOrders')->orderBy('name')->get(),
        ]);
    }

    #[OA\Post(
        path: '/suppliers',
        summary: 'Crear proveedor',
        security: [['sanctum' => []]],
        tags: ['Proveedores'],
        responses: [new OA\Response(response: 201, description: 'Proveedor creado')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:64'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'address' => ['nullable', 'string', 'max:255'],
            'payment_terms_days' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        return response()->json(['data' => Supplier::create($data)], 201);
    }

    public function update(Request $request, Supplier $supplier): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:64'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'address' => ['nullable', 'string', 'max:255'],
            'payment_terms_days' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $supplier->update($data);

        return response()->json(['data' => $supplier]);
    }

    public function destroy(Supplier $supplier): JsonResponse
    {
        if ($supplier->purchaseOrders()->exists()) {
            $supplier->update(['is_active' => false]);
            return response()->json(['message' => 'Proveedor desactivado por tener órdenes asociadas.']);
        }

        $supplier->delete();
        return response()->json(['message' => 'Proveedor eliminado.']);
    }
}

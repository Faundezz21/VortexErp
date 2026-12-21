<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class CustomerController extends Controller
{
    #[OA\Get(
        path: '/customers',
        summary: 'Listar clientes',
        security: [['sanctum' => []]],
        tags: ['Clientes'],
        responses: [new OA\Response(response: 200, description: 'Lista de clientes')]
    )]
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Customer::withCount('salesOrders')->orderBy('name')->get(),
        ]);
    }

    #[OA\Post(
        path: '/customers',
        summary: 'Crear cliente',
        security: [['sanctum' => []]],
        tags: ['Clientes'],
        responses: [new OA\Response(response: 201, description: 'Cliente creado')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:64'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'address' => ['nullable', 'string', 'max:255'],
            'credit_limit' => ['numeric', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        return response()->json(['data' => Customer::create($data)], 201);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:64'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'address' => ['nullable', 'string', 'max:255'],
            'credit_limit' => ['numeric', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $customer->update($data);

        return response()->json(['data' => $customer]);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        if ($customer->salesOrders()->exists()) {
            $customer->update(['is_active' => false]);
            return response()->json(['message' => 'Cliente desactivado por tener ventas asociadas.']);
        }

        $customer->delete();
        return response()->json(['message' => 'Cliente eliminado.']);
    }
}

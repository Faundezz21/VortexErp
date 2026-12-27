<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ProductController extends Controller
{
    #[OA\Get(
        path: '/products',
        summary: 'Listar productos con stock total y lotes',
        security: [['sanctum' => []]],
        tags: ['Catálogo'],
        parameters: [
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'category_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [new OA\Response(response: 200, description: 'Listado de productos')]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category:id,name', 'batches' => fn ($q) => $q->where('quantity', '>', 0)->orderBy('expiration_date')])
            ->withSum('batches as total_stock', 'quantity');

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('barcode', 'like', "%{$search}%");
            });
        }

        if ($categoryId = $request->integer('category_id')) {
            $query->where('category_id', $categoryId);
        }

        if ($request->has('page') || $request->has('per_page')) {
            $perPage = min(100, max(5, $request->integer('per_page', 15)));
            $paginator = $query->orderBy('name')->paginate($perPage);
            $items = collect($paginator->items())->map(function (Product $product) {
                $product->total_stock = (int) ($product->total_stock ?? 0);
                return $product;
            });

            return response()->json([
                'data' => $items,
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                ],
            ]);
        }

        $products = $query->orderBy('name')->get()->map(function (Product $product) {
            $product->total_stock = (int) ($product->total_stock ?? 0);
            return $product;
        });

        return response()->json(['data' => $products]);
    }

    #[OA\Post(
        path: '/products',
        summary: 'Crear nuevo producto',
        security: [['sanctum' => []]],
        tags: ['Catálogo'],
        responses: [new OA\Response(response: 201, description: 'Producto creado')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'sku' => ['required', 'string', 'max:64', 'unique:products,sku'],
            'barcode' => ['nullable', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'unit' => ['required', 'string', 'max:32'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'tax_rate' => ['numeric', 'min:0', 'max:100'],
            'min_stock' => ['integer', 'min:0'],
            'track_batches' => ['boolean'],
            'requires_prescription' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $product = Product::create($data);
        $product->load('category:id,name');
        $product->total_stock = 0;

        AuditService::log('create', 'Product', $product->id, "Producto creado: {$product->sku} - {$product->name}", $request);

        return response()->json(['data' => $product], 201);
    }

    #[OA\Get(
        path: '/products/{product}',
        summary: 'Obtener detalle de producto y sus lotes',
        security: [['sanctum' => []]],
        tags: ['Catálogo'],
        responses: [new OA\Response(response: 200, description: 'Detalle de producto')]
    )]
    public function show(Product $product): JsonResponse
    {
        $product->load(['category:id,name', 'batches.warehouse:id,name']);
        $product->total_stock = (int) $product->batches->sum('quantity');

        return response()->json(['data' => $product]);
    }

    #[OA\Put(
        path: '/products/{product}',
        summary: 'Actualizar producto',
        security: [['sanctum' => []]],
        tags: ['Catálogo'],
        responses: [new OA\Response(response: 200, description: 'Producto actualizado')]
    )]
    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['sometimes', 'required', 'exists:categories,id'],
            'sku' => ['sometimes', 'required', 'string', 'max:64', 'unique:products,sku,' . $product->id],
            'barcode' => ['nullable', 'string', 'max:64'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'unit' => ['sometimes', 'required', 'string', 'max:32'],
            'cost_price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'sale_price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'tax_rate' => ['numeric', 'min:0', 'max:100'],
            'min_stock' => ['integer', 'min:0'],
            'track_batches' => ['boolean'],
            'requires_prescription' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $product->update($data);
        $product->load('category:id,name');
        $product->total_stock = (int) $product->batches()->sum('quantity');

        AuditService::log('update', 'Product', $product->id, "Producto actualizado: {$product->sku}", $request);

        return response()->json(['data' => $product]);
    }

    #[OA\Delete(
        path: '/products/{product}',
        summary: 'Eliminar o desactivar producto',
        security: [['sanctum' => []]],
        tags: ['Catálogo'],
        responses: [new OA\Response(response: 200, description: 'Producto eliminado')]
    )]
    public function destroy(Request $request, Product $product): JsonResponse
    {
        if ($product->stockMovements()->exists()) {
            $product->update(['is_active' => false]);
            AuditService::log('deactivate', 'Product', $product->id, "Producto desactivado: {$product->sku}", $request);
            return response()->json([
                'message' => 'El producto tiene historial en Kardex; fue desactivado.',
            ]);
        }

        AuditService::log('delete', 'Product', $product->id, "Producto eliminado: {$product->sku}", $request);
        $product->delete();

        return response()->json(['message' => 'Producto eliminado.']);
    }
}

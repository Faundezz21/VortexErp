<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class AuditLogController extends Controller
{
    #[OA\Get(
        path: '/audit-logs',
        summary: 'Consultar bitácora de auditoría del sistema',
        security: [['sanctum' => []]],
        tags: ['Auditoría'],
        responses: [new OA\Response(response: 200, description: 'Registros de auditoría')]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::with('user:id,name,role');

        if ($action = $request->string('action')->toString()) {
            $query->where('action', $action);
        }

        if ($entityType = $request->string('entity_type')->toString()) {
            $query->where('entity_type', $entityType);
        }

        if ($dateFrom = $request->string('date_from')->toString()) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $request->string('date_to')->toString()) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $perPage = min(100, max(5, $request->integer('per_page', 20)));
        $paginator = $query->latest()->paginate($perPage);

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }
}

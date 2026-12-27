<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class PaymentController extends Controller
{
    #[OA\Get(
        path: '/payments',
        summary: 'Listar cobros a clientes y pagos a proveedores (Tesorería)',
        security: [['sanctum' => []]],
        tags: ['Tesorería'],
        responses: [new OA\Response(response: 200, description: 'Lista de movimientos financieros')]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = Payment::with('user:id,name');

        if ($type = $request->string('type')->toString()) {
            $query->where('type', $type);
        }

        if ($dateFrom = $request->string('date_from')->toString()) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $request->string('date_to')->toString()) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $payments = $query->latest()->get();

        $totalReceivable = (float) Payment::where('type', 'receivable')->where('status', 'paid')->sum('amount');
        $totalPayable = (float) Payment::where('type', 'payable')->where('status', 'paid')->sum('amount');
        $pendingCount = Payment::where('status', 'pending')->count();

        return response()->json([
            'data' => $payments,
            'summary' => [
                'total_receivable' => round($totalReceivable, 2),
                'total_payable' => round($totalPayable, 2),
                'net_flow' => round($totalReceivable - $totalPayable, 2),
                'pending_count' => $pendingCount,
            ],
        ]);
    }

    #[OA\Post(
        path: '/payments',
        summary: 'Registrar cobro o pago en tesorería',
        security: [['sanctum' => []]],
        tags: ['Tesorería'],
        responses: [new OA\Response(response: 201, description: 'Movimiento registrado')]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:receivable,payable'],
            'party_name' => ['required', 'string', 'max:255'],
            'reference_doc' => ['nullable', 'string', 'max:64'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['required', 'in:cash,card,transfer,credit'],
            'status' => ['nullable', 'in:pending,paid'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $status = $data['status'] ?? 'paid';
        $prefix = $data['type'] === 'receivable' ? 'COB' : 'PAG';

        $payment = Payment::create([
            'payment_number' => $prefix . '-' . now()->format('Ymd') . '-' . str_pad((string) (Payment::max('id') + 1), 4, '0', STR_PAD_LEFT),
            'type' => $data['type'],
            'party_name' => $data['party_name'],
            'reference_doc' => $data['reference_doc'] ?? null,
            'amount' => $data['amount'],
            'payment_method' => $data['payment_method'],
            'status' => $status,
            'paid_at' => $status === 'paid' ? now() : null,
            'user_id' => $request->user()->id,
            'notes' => $data['notes'] ?? null,
        ]);

        AuditService::log('create', 'Payment', $payment->id, "Movimiento tesorería: {$payment->payment_number} ($ {$payment->amount})", $request);

        return response()->json(['data' => $payment->load('user:id,name')], 201);
    }

    #[OA\Patch(
        path: '/payments/{payment}/mark-paid',
        summary: 'Marcar documento pendiente como pagado/cobrado',
        security: [['sanctum' => []]],
        tags: ['Tesorería'],
        responses: [new OA\Response(response: 200, description: 'Pago confirmado')]
    )]
    public function markPaid(Request $request, Payment $payment): JsonResponse
    {
        $payment->update([
            'status' => 'paid',
            'paid_at' => now(),
        ]);

        AuditService::log('paid', 'Payment', $payment->id, "Liquidado: {$payment->payment_number}", $request);

        return response()->json(['data' => $payment->fresh('user:id,name')]);
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use OpenApi\Attributes as OA;

class UserController extends Controller
{
    #[OA\Get(
        path: '/users',
        summary: 'Listar usuarios del sistema',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        responses: [new OA\Response(response: 200, description: 'Lista de usuarios')]
    )]
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => User::orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if (! $request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Solo administradores pueden crear usuarios.'], 403);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'in:admin,manager,cashier,viewer'],
            'phone' => ['nullable', 'string', 'max:32'],
            'is_active' => ['boolean'],
        ]);

        $data['password'] = Hash::make($data['password']);
        $created = User::create($data);

        AuditService::log('create', 'User', $created->id, "Usuario creado: {$created->email} ({$created->role})", $request);

        return response()->json(['data' => $created], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->hasRole('admin')) {
            return response()->json(['message' => 'Solo administradores pueden modificar usuarios.'], 403);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'role' => ['sometimes', 'required', 'in:admin,manager,cashier,viewer'],
            'phone' => ['nullable', 'string', 'max:32'],
            'is_active' => ['boolean'],
        ]);

        $user->update($data);

        AuditService::log('update', 'User', $user->id, "Usuario actualizado: {$user->email}", $request);

        return response()->json(['data' => $user]);
    }
}

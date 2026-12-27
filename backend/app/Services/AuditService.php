<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditService
{
    public static function log(
        string $action,
        string $entityType,
        ?int $entityId,
        string $description,
        ?Request $request = null,
        ?int $userId = null,
    ): void {
        AuditLog::create([
            'user_id' => $userId ?? $request?->user()?->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'description' => $description,
            'ip_address' => $request?->ip(),
        ]);
    }
}

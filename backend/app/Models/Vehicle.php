<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    protected $fillable = [
        'plate',
        'brand_model',
        'type',
        'capacity_kg',
        'driver_name',
        'status',
    ];

    protected function casts(): array
    {
        return ['capacity_kg' => 'integer'];
    }
}

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('plate', 32)->unique();
            $table->string('brand_model');
            $table->string('type', 64)->default('Camión'); // Camión, Furgón, Camioneta
            $table->unsignedInteger('capacity_kg')->default(1500);
            $table->string('driver_name')->nullable();
            $table->string('status', 32)->default('available'); // available, in_route, maintenance
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};

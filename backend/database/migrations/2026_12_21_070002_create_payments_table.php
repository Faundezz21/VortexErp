<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_number', 64)->unique();
            $table->string('type', 32); // receivable (cobro cliente), payable (pago proveedor)
            $table->string('party_name');
            $table->string('reference_doc', 64)->nullable();
            $table->decimal('amount', 12, 2);
            $table->string('payment_method', 32)->default('transfer');
            $table->string('status', 32)->default('paid'); // pending, paid
            $table->timestamp('paid_at')->nullable();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

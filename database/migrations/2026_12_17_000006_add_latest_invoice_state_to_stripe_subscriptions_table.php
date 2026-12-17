<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stripe_subscriptions', function (Blueprint $table): void {
            $table->string('latest_invoice_id')->nullable();
            $table->string('latest_invoice_status')->nullable();
            $table->unsignedBigInteger('latest_invoice_event_created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('stripe_subscriptions', function (Blueprint $table): void {
            $table->dropColumn([
                'latest_invoice_id',
                'latest_invoice_status',
                'latest_invoice_event_created_at',
            ]);
        });
    }
};

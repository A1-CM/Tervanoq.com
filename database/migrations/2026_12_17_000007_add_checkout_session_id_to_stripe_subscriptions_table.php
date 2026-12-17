<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stripe_subscriptions', function (Blueprint $table): void {
            $table->string('checkout_session_id')->nullable()->unique();
        });
    }

    public function down(): void
    {
        Schema::table('stripe_subscriptions', function (Blueprint $table): void {
            $table->dropUnique(['checkout_session_id']);
            $table->dropColumn('checkout_session_id');
        });
    }
};

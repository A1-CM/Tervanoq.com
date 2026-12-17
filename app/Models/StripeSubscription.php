<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StripeSubscription extends Model
{
    protected $fillable = [
        'user_id',
        'stripe_id',
        'stripe_customer_id',
        'checkout_session_id',
        'stripe_price_id',
        'status',
        'quantity',
        'trial_ends_at',
        'current_period_ends_at',
        'ends_at',
        'latest_invoice_id',
        'latest_invoice_status',
        'latest_invoice_event_created_at',
    ];

    protected function casts(): array
    {
        return [
            'trial_ends_at' => 'datetime',
            'current_period_ends_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

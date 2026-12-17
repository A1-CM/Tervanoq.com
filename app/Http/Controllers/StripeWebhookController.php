<?php

namespace App\Http\Controllers;

use App\Models\StripeSubscription;
use App\Models\User;
use App\Services\StripeWebhookSignature;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class StripeWebhookController
{
    public function __invoke(Request $request, StripeWebhookSignature $signature)
    {
        $payload = $request->getContent();

        if (! $signature->isValid(
            $payload,
            $request->header('Stripe-Signature'),
            config('services.stripe.webhook_secret'),
        )) {
            return response()->json(['error' => 'Invalid signature.'], 400);
        }

        try {
            $event = json_decode($payload, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return response()->json(['error' => 'Invalid event payload.'], 400);
        }

        $eventId = $event['id'] ?? null;
        $eventType = $event['type'] ?? null;
        $eventCreated = $event['created'] ?? null;
        $object = $event['data']['object'] ?? null;

        if (! is_string($eventId) || $eventId === '' || ! is_string($eventType) || ! is_array($object)) {
            return response()->json(['error' => 'Invalid event payload.'], 400);
        }

        try {
            DB::transaction(function () use ($eventId, $eventType, $eventCreated, $object): void {
                $inserted = DB::table('stripe_webhook_events')->insertOrIgnore([
                    'event_id' => $eventId,
                    'event_type' => $eventType,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                if (! $inserted) {
                    return;
                }

                if ($eventType === 'checkout.session.completed') {
                    $this->handleCheckoutCompleted($object);
                } elseif (in_array($eventType, [
                    'customer.subscription.created',
                    'customer.subscription.updated',
                    'customer.subscription.deleted',
                ], true)) {
                    $this->handleSubscriptionChanged($object, $eventType);
                } elseif (in_array($eventType, [
                    'invoice.paid',
                    'invoice.payment_failed',
                    'invoice.payment_action_required',
                ], true)) {
                    $this->handleInvoiceChanged($object, $eventType, is_numeric($eventCreated) ? (int) $eventCreated : time());
                }
            });
        } catch (Throwable $exception) {
            Log::error('Stripe webhook processing failed.', [
                'event_id' => $eventId,
                'event_type' => $eventType,
                'exception' => $exception::class,
            ]);

            return response()->json(['error' => 'Event processing failed.'], 500);
        }

        return response()->json(['received' => true]);
    }

    private function handleCheckoutCompleted(array $session): void
    {
        if (($session['mode'] ?? null) !== 'subscription') {
            return;
        }

        $userId = data_get($session, 'client_reference_id') ?? data_get($session, 'metadata.user_id');
        $customerId = $this->stripeId($session['customer'] ?? null);
        $checkoutSessionId = $session['id'] ?? null;
        $subscriptionId = $this->stripeId($session['subscription'] ?? null);

        if (! is_string($userId) || $userId === '') {
            return;
        }

        $user = User::query()->find($userId);

        if (! $user) {
            return;
        }

        if ($customerId && ! $user->stripe_customer_id) {
            $user->forceFill(['stripe_customer_id' => $customerId])->save();
        }

        if (! is_string($checkoutSessionId) || ! str_starts_with($checkoutSessionId, 'cs_') || ! $subscriptionId) {
            return;
        }

        $subscription = StripeSubscription::query()->firstOrNew(['stripe_id' => $subscriptionId]);

        if ($subscription->exists && (int) $subscription->user_id !== (int) $user->getKey()) {
            Log::warning('Stripe Checkout session matched a subscription owned by another local user.', [
                'stripe_subscription_id' => $subscriptionId,
            ]);

            return;
        }

        $subscription->user_id = $user->getKey();
        $subscription->stripe_customer_id = $customerId ?? $subscription->stripe_customer_id;
        $subscription->checkout_session_id = $checkoutSessionId;

        if (! $subscription->exists) {
            $subscription->status = 'pending';
            $subscription->quantity = 1;
        }

        $subscription->save();
    }

    private function handleSubscriptionChanged(array $subscription, string $eventType): void
    {
        $stripeId = $subscription['id'] ?? null;

        if (! is_string($stripeId) || $stripeId === '') {
            return;
        }

        $customerId = $this->stripeId($subscription['customer'] ?? null);
        $userId = data_get($subscription, 'metadata.user_id');
        $user = is_string($userId) ? User::query()->find($userId) : null;

        if (! $user && $customerId) {
            $user = User::query()->where('stripe_customer_id', $customerId)->first();
        }

        if (! $user) {
            Log::notice('Stripe subscription event did not match a local user.', [
                'stripe_subscription_id' => $stripeId,
            ]);

            return;
        }

        if ($customerId && ! $user->stripe_customer_id) {
            $user->forceFill(['stripe_customer_id' => $customerId])->save();
        }

        $item = data_get($subscription, 'items.data.0', []);
        $periodEnd = $this->timestamp(
            data_get($item, 'current_period_end') ?? data_get($subscription, 'current_period_end'),
        );
        $status = $eventType === 'customer.subscription.deleted'
            ? 'canceled'
            : (string) ($subscription['status'] ?? 'unknown');
        $endsAt = $eventType === 'customer.subscription.deleted'
            ? ($this->timestamp($subscription['ended_at'] ?? null) ?? $periodEnd)
            : (($subscription['cancel_at_period_end'] ?? false)
                ? ($this->timestamp($subscription['cancel_at'] ?? null) ?? $periodEnd)
                : null);

        StripeSubscription::query()->updateOrCreate(
            ['stripe_id' => $stripeId],
            [
                'user_id' => $user->getKey(),
                'stripe_customer_id' => $customerId,
                'stripe_price_id' => data_get($item, 'price.id'),
                'status' => $status,
                'quantity' => (int) (data_get($item, 'quantity') ?? 1),
                'trial_ends_at' => $this->timestamp($subscription['trial_end'] ?? null),
                'current_period_ends_at' => $periodEnd,
                'ends_at' => $endsAt,
            ],
        );
    }

    private function handleInvoiceChanged(array $invoice, string $eventType, int $eventCreated): void
    {
        $stripeSubscriptionId = $this->stripeId($invoice['subscription'] ?? null)
            ?? $this->stripeId(data_get($invoice, 'parent.subscription_details.subscription'));

        if (! $stripeSubscriptionId) {
            return;
        }

        $subscription = StripeSubscription::query()
            ->where('stripe_id', $stripeSubscriptionId)
            ->first();

        if (! $subscription || $eventCreated < (int) ($subscription->latest_invoice_event_created_at ?? 0)) {
            return;
        }

        $invoiceStatus = match ($eventType) {
            'invoice.paid' => 'paid',
            'invoice.payment_failed' => 'payment_failed',
            'invoice.payment_action_required' => 'action_required',
        };

        $subscription->forceFill([
            'latest_invoice_id' => is_string($invoice['id'] ?? null) ? $invoice['id'] : null,
            'latest_invoice_status' => $invoiceStatus,
            'latest_invoice_event_created_at' => $eventCreated,
        ])->save();
    }

    private function stripeId(mixed $value): ?string
    {
        if (is_string($value) && $value !== '') {
            return $value;
        }

        $id = is_array($value) ? ($value['id'] ?? null) : null;

        return is_string($id) && $id !== '' ? $id : null;
    }

    private function timestamp(mixed $value): ?Carbon
    {
        return is_numeric($value) ? Carbon::createFromTimestampUTC((int) $value) : null;
    }
}

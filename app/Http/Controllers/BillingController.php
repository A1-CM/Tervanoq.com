<?php

namespace App\Http\Controllers;

use App\Models\StripeSubscription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class BillingController
{
    public function subscriptions(Request $request): JsonResponse
    {
        $user = $request->user();
        $subscriptions = $user->stripeSubscriptions()->latest()->get();

        return response()->json([
            'can_manage_billing' => (bool) ($user->stripe_customer_id
                ?: $subscriptions->first(fn (StripeSubscription $subscription): bool => (bool) $subscription->stripe_customer_id)),
            'subscriptions' => $subscriptions->map(fn (StripeSubscription $subscription): array => $this->present($subscription))->values(),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function checkoutStatus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'session_id' => ['required', 'string', 'starts_with:cs_', 'max:255'],
        ]);

        $subscription = $request->user()->stripeSubscriptions()
            ->where('checkout_session_id', $validated['session_id'])
            ->first();

        if (! $subscription || $subscription->status === 'pending') {
            return response()->json(['state' => 'pending'])->header('Cache-Control', 'private, no-store');
        }

        return response()->json([
            'state' => 'confirmed',
            'subscription' => $this->present($subscription),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function portal(Request $request): JsonResponse
    {
        $user = $request->user();
        $customerId = $user->stripe_customer_id
            ?: $user->stripeSubscriptions()->whereNotNull('stripe_customer_id')->latest()->value('stripe_customer_id');
        $secret = config('services.stripe.secret');

        if (! is_string($secret) || $secret === '') {
            return response()->json([
                'message' => 'Billing management is temporarily unavailable. Please contact hello@tervanoq.com.',
            ], 503);
        }

        if (! is_string($customerId) || $customerId === '') {
            return response()->json([
                'message' => 'There is no Stripe billing account linked to this user yet.',
            ], 422);
        }

        try {
            $response = Http::asForm()
                ->withToken($secret)
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(15)
                ->post('https://api.stripe.com/v1/billing_portal/sessions', [
                    'customer' => $customerId,
                    'return_url' => route('dashboard', absolute: true),
                ]);
        } catch (Throwable $exception) {
            Log::warning('Stripe Billing Portal request failed.', [
                'user_id' => $user->getKey(),
                'exception' => $exception::class,
            ]);

            return response()->json([
                'message' => 'Billing management is temporarily unavailable. Please try again or contact hello@tervanoq.com.',
            ], 503);
        }

        $portalUrl = $response->json('url');
        $portalHost = is_string($portalUrl) ? parse_url($portalUrl, PHP_URL_HOST) : null;

        if (! $response->successful()
            || ! is_string($portalUrl)
            || parse_url($portalUrl, PHP_URL_SCHEME) !== 'https'
            || $portalHost !== 'billing.stripe.com') {
            Log::warning('Stripe did not return a valid Billing Portal URL.', [
                'user_id' => $user->getKey(),
                'http_status' => $response->status(),
            ]);

            return response()->json([
                'message' => 'Billing management is temporarily unavailable. Please try again or contact hello@tervanoq.com.',
            ], 503);
        }

        return response()->json(['url' => $portalUrl]);
    }

    private function present(StripeSubscription $subscription): array
    {
        $plan = $this->planDetails($subscription->stripe_price_id);

        return [
            'plan' => $plan['plan'],
            'interval' => $plan['interval'],
            'status' => $subscription->status,
            'current_period_ends_at' => $subscription->current_period_ends_at?->toIso8601String(),
            'ends_at' => $subscription->ends_at?->toIso8601String(),
            'latest_invoice_status' => $subscription->latest_invoice_status,
        ];
    }

    private function planDetails(?string $priceId): array
    {
        foreach (['growth' => 'Growth', 'scale' => 'Scale'] as $plan => $label) {
            foreach (['month' => 'Monthly', 'year' => 'Yearly'] as $interval => $intervalLabel) {
                $configuredPriceId = config("services.stripe.prices.{$plan}.{$interval}");

                if (is_string($priceId) && is_string($configuredPriceId) && $priceId === $configuredPriceId) {
                    return ['plan' => $label, 'interval' => $intervalLabel];
                }
            }
        }

        return ['plan' => 'Subscription', 'interval' => null];
    }
}

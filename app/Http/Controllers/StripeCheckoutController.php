<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Throwable;

class StripeCheckoutController
{
    public function __invoke(Request $request)
    {
        $validated = Validator::make($request->query(), [
            'plan' => ['required', 'in:growth,scale'],
            'interval' => ['required', 'in:month,year'],
        ])->validate();

        $priceId = config("services.stripe.prices.{$validated['plan']}.{$validated['interval']}");
        $secret = config('services.stripe.secret');

        if (! is_string($secret) || $secret === '' || ! is_string($priceId) || ! str_starts_with($priceId, 'price_')) {
            abort(503, 'Stripe checkout is not configured for this plan yet. Please contact hello@tervanoq.com.');
        }

        $user = $request->user();
        $userId = (string) $user->getKey();
        $siteUrl = rtrim((string) config('app.url'), '/');

        $checkout = [
            'mode' => 'subscription',
            'line_items' => [[
                'price' => $priceId,
                'quantity' => 1,
            ]],
            'success_url' => route('billing.success', absolute: true).'?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => $siteUrl.'/#pricing',
            'client_reference_id' => $userId,
            'metadata' => [
                'user_id' => $userId,
                'plan' => $validated['plan'],
                'interval' => $validated['interval'],
            ],
            'subscription_data' => [
                'metadata' => [
                    'user_id' => $userId,
                    'plan' => $validated['plan'],
                    'interval' => $validated['interval'],
                ],
            ],
            'allow_promotion_codes' => 'true',
        ];

        if ($user->stripe_customer_id) {
            $checkout['customer'] = $user->stripe_customer_id;
        } else {
            $checkout['customer_email'] = $user->email;
        }

        try {
            $response = Http::asForm()
                ->withToken($secret)
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(15)
                ->post('https://api.stripe.com/v1/checkout/sessions', $checkout);
        } catch (Throwable $exception) {
            Log::warning('Stripe Checkout request failed.', [
                'user_id' => $user->getKey(),
                'exception' => $exception::class,
            ]);

            abort(503, 'Checkout is temporarily unavailable. Please try again or contact hello@tervanoq.com.');
        }

        $checkoutUrl = $response->json('url');

        if (! $response->successful()
            || ! is_string($checkoutUrl)
            || ! str_starts_with($checkoutUrl, 'https://checkout.stripe.com/')) {
            Log::warning('Stripe did not return a Checkout URL.', [
                'user_id' => $user->getKey(),
                'http_status' => $response->status(),
                'stripe_error_code' => $response->json('error.code'),
            ]);

            abort(503, 'Checkout is temporarily unavailable. Please try again or contact hello@tervanoq.com.');
        }

        return redirect()->away($checkoutUrl);
    }
}

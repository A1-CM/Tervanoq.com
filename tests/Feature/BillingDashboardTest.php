<?php

namespace Tests\Feature;

use App\Models\StripeSubscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class BillingDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_requires_an_authenticated_user(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
        $this->getJson('/billing/subscriptions')->assertUnauthorized();
    }

    public function test_authenticated_customer_can_open_the_dashboard_with_an_empty_state(): void
    {
        $customer = $this->makeUser('new-customer@example.com');

        $this->actingAs($customer)
            ->get('/dashboard')
            ->assertOk();

        $this->getJson('/billing/subscriptions')
            ->assertOk()
            ->assertJsonPath('can_manage_billing', false)
            ->assertJsonCount(0, 'subscriptions');
    }

    public function test_customer_only_receives_their_own_subscription_summary(): void
    {
        config([
            'services.stripe.prices.growth.month' => 'price_growth_monthly',
            'services.stripe.prices.scale.year' => 'price_scale_yearly',
        ]);

        $customer = $this->makeUser('customer@example.com');
        $otherCustomer = $this->makeUser('other@example.com');

        StripeSubscription::query()->create([
            'user_id' => $customer->id,
            'stripe_id' => 'sub_customer',
            'stripe_customer_id' => 'cus_customer',
            'stripe_price_id' => 'price_growth_monthly',
            'status' => 'active',
            'latest_invoice_status' => 'paid',
        ]);
        StripeSubscription::query()->create([
            'user_id' => $otherCustomer->id,
            'stripe_id' => 'sub_other',
            'stripe_customer_id' => 'cus_other',
            'stripe_price_id' => 'price_scale_yearly',
            'status' => 'active',
        ]);

        $this->actingAs($customer)
            ->getJson('/billing/subscriptions')
            ->assertOk()
            ->assertJsonPath('can_manage_billing', true)
            ->assertJsonCount(1, 'subscriptions')
            ->assertJsonPath('subscriptions.0.plan', 'Growth')
            ->assertJsonPath('subscriptions.0.interval', 'Monthly')
            ->assertJsonPath('subscriptions.0.status', 'active')
            ->assertJsonPath('subscriptions.0.latest_invoice_status', 'paid');
    }

    public function test_checkout_return_waits_for_the_matching_webhook_subscription(): void
    {
        config([
            'services.stripe.webhook_secret' => 'whsec_feature_test',
            'services.stripe.prices.growth.month' => 'price_growth_monthly',
        ]);

        $customer = $this->makeUser('checkout@example.com');

        $this->sendStripeEvent([
            'id' => 'evt_checkout_completed',
            'type' => 'checkout.session.completed',
            'created' => time(),
            'data' => ['object' => [
                'id' => 'cs_test_customer_checkout',
                'mode' => 'subscription',
                'client_reference_id' => (string) $customer->id,
                'customer' => 'cus_checkout_customer',
                'subscription' => 'sub_checkout_customer',
            ]],
        ])->assertOk();

        $this->actingAs($customer)
            ->getJson('/billing/checkout/status?session_id=cs_test_customer_checkout')
            ->assertOk()
            ->assertJsonPath('state', 'pending');

        $this->sendStripeEvent([
            'id' => 'evt_subscription_created',
            'type' => 'customer.subscription.created',
            'created' => time(),
            'data' => ['object' => [
                'id' => 'sub_checkout_customer',
                'customer' => 'cus_checkout_customer',
                'status' => 'active',
                'metadata' => ['user_id' => (string) $customer->id],
                'items' => ['data' => [[
                    'quantity' => 1,
                    'current_period_end' => time() + 2592000,
                    'price' => ['id' => 'price_growth_monthly'],
                ]]],
            ]],
        ])->assertOk();

        $this->getJson('/billing/checkout/status?session_id=cs_test_customer_checkout')
            ->assertOk()
            ->assertJsonPath('state', 'confirmed')
            ->assertJsonPath('subscription.plan', 'Growth')
            ->assertJsonPath('subscription.interval', 'Monthly')
            ->assertJsonPath('subscription.status', 'active');

        $this->assertDatabaseHas('stripe_subscriptions', [
            'stripe_id' => 'sub_checkout_customer',
            'checkout_session_id' => 'cs_test_customer_checkout',
            'user_id' => $customer->id,
        ]);
    }

    public function test_checkout_status_does_not_reveal_another_customers_checkout(): void
    {
        $owner = $this->makeUser('owner@example.com');
        $visitor = $this->makeUser('visitor@example.com');

        StripeSubscription::query()->create([
            'user_id' => $owner->id,
            'stripe_id' => 'sub_private',
            'checkout_session_id' => 'cs_test_private_checkout',
            'status' => 'active',
        ]);

        $this->actingAs($visitor)
            ->getJson('/billing/checkout/status?session_id=cs_test_private_checkout')
            ->assertOk()
            ->assertJsonPath('state', 'pending')
            ->assertJsonMissingPath('subscription');
    }

    public function test_customer_can_request_a_stripe_billing_portal_session(): void
    {
        config(['services.stripe.secret' => 'sk_test_feature']);
        Http::fake([
            'https://api.stripe.com/v1/billing_portal/sessions' => Http::response([
                'url' => 'https://billing.stripe.com/p/session/test_portal_session',
            ]),
        ]);

        $customer = $this->makeUser('portal@example.com', 'cus_portal_customer');

        $this->actingAs($customer)
            ->postJson('/billing/portal')
            ->assertOk()
            ->assertJsonPath('url', 'https://billing.stripe.com/p/session/test_portal_session');

        Http::assertSent(fn ($request): bool => $request->url() === 'https://api.stripe.com/v1/billing_portal/sessions'
            && $request['customer'] === 'cus_portal_customer'
            && $request['return_url'] === route('dashboard', absolute: true));
    }

    private function makeUser(string $email, ?string $stripeCustomerId = null): User
    {
        return User::query()->create([
            'name' => 'Test Customer',
            'email' => $email,
            'password' => 'a-secure-test-password',
            'stripe_customer_id' => $stripeCustomerId,
        ]);
    }

    private function sendStripeEvent(array $event)
    {
        $payload = json_encode($event, JSON_THROW_ON_ERROR);
        $timestamp = time();
        $signature = hash_hmac('sha256', $timestamp.'.'.$payload, 'whsec_feature_test');

        return $this->call('POST', '/stripe/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => "t={$timestamp},v1={$signature}",
        ], $payload);
    }
}

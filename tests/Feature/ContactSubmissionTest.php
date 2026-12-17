<?php

namespace Tests\Feature;

use App\Mail\ContactInquiry;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactSubmissionTest extends TestCase
{
    public function test_contact_submission_fails_closed_when_turnstile_is_not_configured(): void
    {
        Mail::fake();

        $this->post(route('contact.store'), $this->validContact())
            ->assertRedirect('/')
            ->assertSessionHasErrors('turnstile');

        Http::assertNothingSent();
        Mail::assertNothingSent();
    }

    public function test_contact_submission_is_emailed_only_after_turnstile_verifies(): void
    {
        config([
            'services.turnstile.site_key' => 'site-key',
            'services.turnstile.secret_key' => 'secret-key',
            'services.contact.recipient' => 'sales@tervanoq.com',
        ]);
        Http::fake([
            'https://challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([
                'success' => true,
                'action' => 'contact',
            ]),
        ]);
        Mail::fake();

        $this->post(route('contact.store'), $this->validContact([
            'cf-turnstile-response' => 'valid-turnstile-token',
        ]))
            ->assertRedirect('/')
            ->assertSessionHas('contact_submitted', true);

        Http::assertSent(function (ClientRequest $request): bool {
            return $request->url() === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
                && $request['secret'] === 'secret-key'
                && $request['response'] === 'valid-turnstile-token'
                && is_string($request['idempotency_key']);
        });

        Mail::assertSent(ContactInquiry::class, function (ContactInquiry $mail): bool {
            return $mail->hasTo('sales@tervanoq.com')
                && $mail->contact['name'] === 'Alex Rivera'
                && $mail->contact['message'] === 'Please arrange a product walkthrough.';
        });
    }

    public function test_contact_submission_is_rejected_when_turnstile_does_not_verify(): void
    {
        config([
            'services.turnstile.site_key' => 'site-key',
            'services.turnstile.secret_key' => 'secret-key',
        ]);
        Http::fake([
            'https://challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([
                'success' => false,
                'action' => 'contact',
            ]),
        ]);
        Mail::fake();

        $this->post(route('contact.store'), $this->validContact([
            'cf-turnstile-response' => 'invalid-token',
        ]))
            ->assertRedirect('/')
            ->assertSessionHasErrors('turnstile');

        Mail::assertNothingSent();
    }

    public function test_honeypot_submission_is_discarded_without_sending_email(): void
    {
        config([
            'services.turnstile.site_key' => 'site-key',
            'services.turnstile.secret_key' => 'secret-key',
        ]);
        Mail::fake();

        $this->post(route('contact.store'), $this->validContact([
            'website' => 'https://spam.example',
        ]))
            ->assertRedirect('/')
            ->assertSessionHas('contact_submitted', true);

        Http::assertNothingSent();
        Mail::assertNothingSent();
    }

    /** @return array<string, string> */
    private function validContact(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Alex Rivera',
            'email' => 'alex@example.com',
            'company' => 'Example Inc.',
            'topic' => 'demo',
            'message' => 'Please arrange a product walkthrough.',
        ], $overrides);
    }
}

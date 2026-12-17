<?php

namespace App\Http\Controllers;

use App\Mail\ContactInquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Throwable;

class ContactController
{
    public function store(Request $request): RedirectResponse
    {
        $oldInput = $request->only(['name', 'email', 'company', 'topic', 'message']);

        $validator = Validator::make($oldInput, [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'topic' => ['required', 'in:demo,pricing,general'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput($oldInput);
        }

        // Silently discard likely bots that fill the visually hidden honeypot.
        if ($request->filled('website')) {
            return redirect()->route('home')->with('contact_submitted', true);
        }

        $siteKey = config('services.turnstile.site_key');
        $secretKey = config('services.turnstile.secret_key');
        $token = $request->input('cf-turnstile-response');

        if (! $siteKey || ! $secretKey) {
            return back()->withErrors([
                'turnstile' => 'Secure form verification is temporarily unavailable. Please email hello@tervanoq.com.',
            ])->withInput($oldInput);
        }

        if (! is_string($token) || $token === '' || strlen($token) > 2048) {
            return back()->withErrors([
                'turnstile' => 'Please complete the security check and try again.',
            ])->withInput($oldInput);
        }

        try {
            $verification = Http::asForm()
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(8)
                ->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                    'secret' => $secretKey,
                    'response' => $token,
                    'remoteip' => $request->ip(),
                    'idempotency_key' => (string) Str::uuid(),
                ]);
        } catch (Throwable $exception) {
            Log::warning('Turnstile verification request failed.', ['exception' => $exception::class]);

            return back()->withErrors([
                'turnstile' => 'We could not verify the security check. Please try again.',
            ])->withInput($oldInput);
        }

        if (! $verification->successful()
            || $verification->json('success') !== true
            || $verification->json('action') !== 'contact') {
            return back()->withErrors([
                'turnstile' => 'Please complete the security check and try again.',
            ])->withInput($oldInput);
        }

        $data = $validator->validated();
        $recipient = config('services.contact.recipient');

        try {
            Mail::to($recipient)->send(new ContactInquiry($data));
        } catch (Throwable $exception) {
            Log::error('Contact form email could not be delivered.', ['exception' => $exception::class]);

            return back()->withErrors([
                'contact' => 'We could not send your message right now. Please email hello@tervanoq.com.',
            ])->withInput($oldInput);
        }

        return redirect()->route('home')->with('contact_submitted', true);
    }
}

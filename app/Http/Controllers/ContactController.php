<?php

namespace App\Http\Controllers;

use App\Mail\ContactInquiry;
use Illuminate\Http\JsonResponse;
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
    public function store(Request $request): JsonResponse|RedirectResponse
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
            return $this->failure($request, $validator->errors()->toArray(), $oldInput);
        }

        // Silently discard likely bots that fill the visually hidden honeypot.
        if ($request->filled('website')) {
            return $this->success($request);
        }

        $siteKey = config('services.turnstile.site_key');
        $secretKey = config('services.turnstile.secret_key');
        $token = $request->input('cf-turnstile-response');

        if (! $siteKey || ! $secretKey) {
            return $this->failure($request, [
                'turnstile' => ['Secure form verification is temporarily unavailable. Please email hello@tervanoq.com.'],
            ], $oldInput);
        }

        if (! is_string($token) || $token === '' || strlen($token) > 2048) {
            return $this->failure($request, [
                'turnstile' => ['Please complete the security check and try again.'],
            ], $oldInput);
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

            return $this->failure($request, [
                'turnstile' => ['We could not verify the security check. Please try again.'],
            ], $oldInput);
        }

        if (! $verification->successful()
            || $verification->json('success') !== true
            || $verification->json('action') !== 'contact') {
            return $this->failure($request, [
                'turnstile' => ['Please complete the security check and try again.'],
            ], $oldInput);
        }

        $data = $validator->validated();
        $recipient = config('services.contact.recipient');

        try {
            Mail::to($recipient)->send(new ContactInquiry($data));
        } catch (Throwable $exception) {
            Log::error('Contact form email could not be delivered.', ['exception' => $exception::class]);

            return $this->failure($request, [
                'contact' => ['We could not send your message right now. Please email hello@tervanoq.com.'],
            ], $oldInput);
        }

        return $this->success($request);
    }

    /** @param array<string, array<int, string>> $errors
     *  @param array<string, mixed> $oldInput
     */
    private function failure(Request $request, array $errors, array $oldInput): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Please check the form and try again.',
                'errors' => $errors,
            ], 422);
        }

        return back()->withErrors($errors)->withInput($oldInput);
    }

    private function success(Request $request): JsonResponse|RedirectResponse
    {
        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'We received your message and a Tervanoq team member will follow up within one business day.',
            ]);
        }

        return redirect()->route('home')->with('contact_submitted', true);
    }
}

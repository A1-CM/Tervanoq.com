<?php

namespace App\Http\Controllers;

use App\Services\GroqSiteAssistant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class GroqSiteAssistantController
{
    public function __invoke(Request $request, GroqSiteAssistant $assistant): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:2', 'max:1500'],
            'history' => ['sometimes', 'array', 'max:8'],
            'history.*.role' => ['required', 'in:user,assistant'],
            'history.*.content' => ['required', 'string', 'max:1500'],
        ]);

        try {
            return response()->json([
                'answer' => $assistant->answer($validated['message'], $validated['history'] ?? []),
            ]);
        } catch (Throwable $exception) {
            Log::warning('Public Groq site assistant request failed.', [
                'exception' => $exception::class,
            ]);

            $status = str_contains($exception->getMessage(), 'not configured') ? 503 : 502;

            return response()->json([
                'message' => $status === 503
                    ? 'The assistant is temporarily unavailable. Please contact hello@tervanoq.com.'
                    : 'I could not get a response just now. Please try again in a moment.',
            ], $status);
        }
    }
}

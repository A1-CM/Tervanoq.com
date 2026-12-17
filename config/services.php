<?php

return [
    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI', rtrim((string) env('APP_URL', ''), '/').'/auth/google/callback'),
    ],

    'turnstile' => [
        'site_key' => env('TURNSTILE_SITE_KEY'),
        'secret_key' => env('TURNSTILE_SECRET_KEY'),
    ],

    'stripe' => [
        'secret' => env('STRIPE_SECRET_KEY'),
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
        'prices' => [
            'growth' => [
                'month' => env('STRIPE_PRICE_GROWTH_MONTHLY'),
                'year' => env('STRIPE_PRICE_GROWTH_YEARLY'),
            ],
            'scale' => [
                'month' => env('STRIPE_PRICE_SCALE_MONTHLY'),
                'year' => env('STRIPE_PRICE_SCALE_YEARLY'),
            ],
        ],
    ],

    'groq' => [
        'api_key' => env('GROQ_API_KEY'),
        'model' => env('GROQ_MODEL', 'openai/gpt-oss-20b'),
    ],

    'contact' => [
        'recipient' => env('CONTACT_RECIPIENT', 'hello@tervanoq.com'),
    ],
];

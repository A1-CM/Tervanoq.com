# Tervanoq

Laravel 13 and React 19 foundation for Tervanoq.com. The UI is bundled with Vite and served from Laravel.

## Local setup

Requires PHP 8.3+, Composer, Node.js 22+, and npm.

```sh
composer install
cp .env.example .env
php artisan key:generate
npm install
npm run dev
```

## Continuous deployment

Pushes to `main` use a configuration-only job to read `APP_URL`, `CPANEL_PUBLIC_DIR`, `CPANEL_DOMAIN`, `CPANEL_ALLOW_INDEX_REPLACE`, and `CPANEL_HEALTH_PATH` from the `production` GitHub environment. That job creates no deployment record; the next job calls the organization deploy workflow pinned to `A1-CM/.github@v1.0.11`. Create the `production` environment in repository settings and set those variables there. Keep the cPanel account variables and `CPANEL_ACCOUNT_B_API_TOKEN` / `MAIL_HOST` secrets at repository or organization scope because the pinned reusable workflow reads them directly. Start the deploy workflow manually to choose the cPanel document root behavior.

To restore a retained release, run **Roll back Tervanoq on cPanel** from Actions and choose the number of releases to go back. It reads the same production environment variables and calls the organization rollback workflow pinned to `A1-CM/.github@v1.0.11`.

## Google sign-in and contact form

The production deployment reads `APP_ENV_EXTRA` from the `production` GitHub environment secret. Append these entries to the existing secret, preserving any settings already in it:

```dotenv
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GOOGLE_REDIRECT_URI=https://tervanoq.com/auth/google/callback
TURNSTILE_SITE_KEY=your-cloudflare-turnstile-site-key
TURNSTILE_SECRET_KEY=your-cloudflare-turnstile-secret-key
CONTACT_RECIPIENT=hello@tervanoq.com
```

Register `https://tervanoq.com/auth/google/callback` as an authorized redirect URI in the Google OAuth client. Configure the Cloudflare Turnstile widget for `tervanoq.com` and `www.tervanoq.com` if both hostnames serve the site. Contact messages are emailed through the deployment's existing mail configuration; delivery cannot succeed until that mail account is configured.

The Google sign-in migration adds `google_id` to `users`. Apply pending Laravel migrations to the production database before enabling Google sign-in.

## Stripe subscriptions

The Growth and Scale cards start Stripe Checkout for authenticated users. Create four recurring USD Prices in Stripe and configure their Price IDs alongside the server-side API and webhook credentials:

| Environment variable | Stripe price |
| --- | --- |
| `STRIPE_PRICE_GROWTH_MONTHLY` | Growth, $610 per month |
| `STRIPE_PRICE_GROWTH_YEARLY` | Growth, $5,880 per year ($490 per month equivalent) |
| `STRIPE_PRICE_SCALE_MONTHLY` | Scale, $1,810 per month |
| `STRIPE_PRICE_SCALE_YEARLY` | Scale, $17,400 per year ($1,450 per month equivalent) |

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` from the same Stripe mode as those Prices. Register `https://tervanoq.com/stripe/webhook` in Stripe Workbench as an HTTPS webhook destination for **Your account**, using **Snapshot** payloads and these events:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`
- `invoice.payment_action_required`

Checkout associates the Stripe Customer and Subscription with the signed-in Tervanoq user. The webhook verifies Stripe signatures, ignores duplicate event IDs, stores subscription status, and records the latest invoice outcome. Apply the pending migrations before accepting live purchases. Keep the Stripe API key and webhook signing secret server-side; never add either to React or commit them.

For production deployment, add the Stripe values to the existing `APP_ENV_EXTRA` secret without replacing its current settings. Use the sandbox key, sandbox Price IDs, and sandbox endpoint signing secret together while testing; configure the live values only when ready to accept live payments.

## Public Groq assistant

The homepage and anomaly demo include a first-party assistant that answers from curated public product and pricing facts. It does not read account data or save chat transcripts. Configure `GROQ_API_KEY` on the server. `GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`. The key is only used for server requests to Groq and is never sent to the browser.

For production deployment, add `GROQ_API_KEY` and, if desired, `GROQ_MODEL` to `APP_ENV_EXTRA`. The public chat endpoint is rate limited and returns a safe unavailable response when the key is not configured.

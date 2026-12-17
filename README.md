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

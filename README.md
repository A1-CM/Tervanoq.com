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

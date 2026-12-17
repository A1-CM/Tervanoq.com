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

Pushes to `main` invoke the organization reusable Laravel cPanel deployment workflow, pinned to `A1-CM/.github@v1.0.11`. Configure the repository variables and secrets expected by that reusable workflow, including `APP_URL`, cPanel account variables, `CPANEL_ACCOUNT_B_API_TOKEN`, and `MAIL_HOST`. The workflow can also be started manually to select the cPanel document root behavior.

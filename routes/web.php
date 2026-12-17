<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\GroqSiteAssistantController;
use App\Http\Controllers\StripeCheckoutController;
use App\Http\Controllers\StripeWebhookController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'app')->name('home');
Route::view('/anomaly-demo', 'app')->name('anomaly-demo');

Route::view('/login', 'app')->name('login');
Route::view('/register', 'app')->name('register');
Route::view('/billing/success', 'app')->middleware('auth')->name('billing.success');
Route::view('/dashboard', 'app')->middleware('auth')->name('dashboard');

Route::get('/billing/subscriptions', [BillingController::class, 'subscriptions'])
    ->middleware(['auth', 'throttle:60,1'])
    ->name('billing.subscriptions');

Route::get('/billing/checkout/status', [BillingController::class, 'checkoutStatus'])
    ->middleware(['auth', 'throttle:60,1'])
    ->name('billing.checkout.status');

Route::post('/billing/portal', [BillingController::class, 'portal'])
    ->middleware(['auth', 'throttle:10,1'])
    ->name('billing.portal');

Route::get('/billing/checkout', StripeCheckoutController::class)
    ->middleware(['auth', 'throttle:10,1'])
    ->name('billing.checkout');

Route::post('/stripe/webhook', StripeWebhookController::class)
    ->name('stripe.webhook');

Route::post('/assistant/chat', GroqSiteAssistantController::class)
    ->middleware('throttle:10,1')
    ->name('assistant.chat');

Route::post('/login', [AuthController::class, 'login'])
    ->middleware(['guest', 'throttle:6,1'])
    ->name('login.store');

Route::post('/register', [AuthController::class, 'register'])
    ->middleware(['guest', 'throttle:5,1'])
    ->name('register.store');

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect'])
    ->middleware('guest')
    ->name('auth.google.redirect');

Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])
    ->middleware('guest')
    ->name('auth.google.callback');

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');

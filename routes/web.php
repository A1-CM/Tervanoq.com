<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'app')->name('home');
Route::view('/anomaly-demo', 'app')->name('anomaly-demo');

Route::view('/login', 'app')->name('login');
Route::view('/register', 'app')->name('register');

Route::post('/login', [AuthController::class, 'login'])
    ->middleware(['guest', 'throttle:6,1'])
    ->name('login.store');

Route::post('/register', [AuthController::class, 'register'])
    ->middleware(['guest', 'throttle:5,1'])
    ->name('register.store');

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

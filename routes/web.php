<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'app')->name('home');
Route::view('/anomaly-demo', 'app')->name('anomaly-demo');

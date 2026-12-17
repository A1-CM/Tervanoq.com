<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('about:tervanoq', function () {
    $this->comment('Tervanoq is ready for its first feature.');
})->purpose('Show the Tervanoq application status');

<?php

use App\Http\Controllers\Api\VoucherController;
use Illuminate\Support\Facades\Route;

Route::get('/vouchers', [VoucherController::class, 'index']);
Route::get('/seats', [VoucherController::class, 'seats']);
Route::post('/check', [VoucherController::class, 'check']);
Route::post('/generate', [VoucherController::class, 'generate']);

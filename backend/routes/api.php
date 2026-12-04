<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MataKuliahController;
use App\Http\Controllers\MateriController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);

    Route::get('/mata-kuliah', [MataKuliahController::class, 'index']);
    Route::post('/mata-kuliah', [MataKuliahController::class, 'store']);
    Route::delete('/mata-kuliah/{id}', [MataKuliahController::class, 'destroy']);

    Route::get('/materi', [MateriController::class, 'index']);
    Route::post('/materi', [MateriController::class, 'store']);
    Route::patch('/materi/{id}', [MateriController::class, 'update']);
    Route::patch('/materi/{id}/bookmark', [MateriController::class, 'toggleBookmark']);
    Route::get('/materi/{id}/file', [MateriController::class, 'download'])->name('api.materi.file');
    Route::delete('/materi/{id}', [MateriController::class, 'destroy']);
});

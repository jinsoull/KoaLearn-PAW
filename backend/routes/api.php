<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FlashcardController;
use App\Http\Controllers\KuisController;
use App\Http\Controllers\LogBelajarController;
use App\Http\Controllers\MataKuliahController;
use App\Http\Controllers\MateriController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StreakController;
use App\Http\Controllers\TugasController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);

    // Fitur 3 & 4: Dashboard + Profil
    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);
    Route::get('/profil', [ProfileController::class, 'show']);
    Route::put('/profil', [ProfileController::class, 'update']);
    Route::put('/profil/avatar', [ProfileController::class, 'updateAvatar']);
    // Fitur 6: Kuis
    Route::get('/kuis', [KuisController::class, 'index']);
    Route::post('/kuis', [KuisController::class, 'store']);
    Route::put('/kuis/{id}', [KuisController::class, 'update']);
    Route::delete('/kuis/{id}', [KuisController::class, 'destroy']);
    Route::post('/kuis/{id}/submit', [KuisController::class, 'submit']);

    // Fitur 7: Flashcard
    Route::get('/flashcard', [FlashcardController::class, 'index']);
    Route::post('/flashcard', [FlashcardController::class, 'store']);
    Route::patch('/flashcard/{id}/status', [FlashcardController::class, 'updateStatus']);
    Route::delete('/flashcard/{id}', [FlashcardController::class, 'destroy']);

    // Fitur 10: Streak Belajar (query data)
    Route::get('/streak', [StreakController::class, 'index']);

    // Task Tracker / Kalender
    Route::get('/tugas', [TugasController::class, 'index']);
    Route::post('/tugas', [TugasController::class, 'store']);
    Route::patch('/tugas/{id}', [TugasController::class, 'update']);
    Route::delete('/tugas/{id}', [TugasController::class, 'destroy']);

    // Pomodoro & Log Belajar
    Route::get('/log-belajar', [LogBelajarController::class, 'index']);
    Route::post('/log-belajar', [LogBelajarController::class, 'store']);

    Route::get('/mata-kuliah', [MataKuliahController::class, 'index']);
    Route::post('/mata-kuliah', [MataKuliahController::class, 'store']);
    Route::delete('/mata-kuliah/{id}', [MataKuliahController::class, 'destroy']);

    Route::get('/materi', [MateriController::class, 'index']);
    Route::post('/materi', [MateriController::class, 'store']);
    Route::patch('/materi/{id}', [MateriController::class, 'update']);
    Route::patch('/materi/{id}/bookmark', [MateriController::class, 'toggleBookmark']);
    Route::get('/materi/{id}/file', [MateriController::class, 'download'])->name('api.materi.file');
    Route::delete('/materi/{id}', [MateriController::class, 'destroy']);

    Route::middleware(EnsureUserIsAdmin::class)->prefix('admin')->group(function () {
        Route::get('/users', [AdminController::class, 'index']);
        Route::patch('/users/{id}', [AdminController::class, 'updateRole']);
        Route::delete('/users/{id}', [AdminController::class, 'destroy']);
    });
});

<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\FlashcardController;
use App\Http\Controllers\KuisController;
use App\Http\Controllers\StreakController;
use App\Http\Controllers\TugasController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LogBelajarController;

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
});
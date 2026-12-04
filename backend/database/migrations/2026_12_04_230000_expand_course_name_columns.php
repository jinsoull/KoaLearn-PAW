<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kuis', function (Blueprint $table) {
            $table->string('mata_kuliah', 150)->change();
        });

        Schema::table('kuis_riwayat', function (Blueprint $table) {
            $table->string('mata_kuliah', 150)->change();
        });

        Schema::table('flashcard', function (Blueprint $table) {
            $table->string('mata_kuliah', 150)->change();
        });

        Schema::table('log_belajar', function (Blueprint $table) {
            $table->string('mata_kuliah', 150)->nullable()->change();
        });

        Schema::table('pomodoro_sessions', function (Blueprint $table) {
            $table->string('mata_kuliah', 150)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('kuis', function (Blueprint $table) {
            $table->string('mata_kuliah', 120)->change();
        });

        Schema::table('kuis_riwayat', function (Blueprint $table) {
            $table->string('mata_kuliah', 120)->change();
        });

        Schema::table('flashcard', function (Blueprint $table) {
            $table->string('mata_kuliah', 120)->change();
        });

        Schema::table('log_belajar', function (Blueprint $table) {
            $table->string('mata_kuliah', 100)->nullable()->change();
        });

        Schema::table('pomodoro_sessions', function (Blueprint $table) {
            $table->string('mata_kuliah', 100)->nullable()->change();
        });
    }
};

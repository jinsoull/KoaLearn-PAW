<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pomodoro_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('mata_kuliah', 100)->nullable();
            $table->unsignedSmallInteger('durasi_menit');
            $table->unsignedInteger('elapsed_seconds')->default(0);
            $table->string('status', 20)->default('running');
            $table->timestamp('active_since')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'status']);
        });

        Schema::table('log_belajar', function (Blueprint $table) {
            $table->foreignId('pomodoro_session_id')
                ->nullable()
                ->unique()
                ->constrained('pomodoro_sessions')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('log_belajar', function (Blueprint $table) {
            $table->dropUnique(['pomodoro_session_id']);
            $table->dropConstrainedForeignId('pomodoro_session_id');
        });
        Schema::dropIfExists('pomodoro_sessions');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('log_belajar', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('mata_kuliah', 100)->nullable();
            $table->unsignedSmallInteger('durasi_menit');
            $table->dateTime('waktu_selesai');
        });
    }

    public function down(): void
    {
        Schema::table('log_belajar', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn(['mata_kuliah', 'durasi_menit', 'waktu_selesai']);
        });
    }
};

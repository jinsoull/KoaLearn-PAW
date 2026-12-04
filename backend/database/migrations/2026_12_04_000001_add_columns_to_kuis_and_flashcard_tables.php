<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kuis', function (Blueprint $table) {
            $table->foreignId('user_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('mata_kuliah', 120)->after('user_id');
            $table->string('judul', 180)->after('mata_kuliah');
            $table->json('soal')->after('judul');
            $table->unsignedTinyInteger('skor_terbaik')->nullable()->after('soal');
        });

        Schema::create('kuis_riwayat', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('kuis_id')->constrained('kuis')->cascadeOnDelete();
            $table->string('judul', 180);
            $table->string('mata_kuliah', 120);
            $table->unsignedTinyInteger('skor');
            $table->unsignedSmallInteger('benar');
            $table->unsignedSmallInteger('total_soal');
            $table->timestamps();
        });

        Schema::table('flashcard', function (Blueprint $table) {
            $table->foreignId('user_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('mata_kuliah', 120)->after('user_id');
            $table->string('judul', 180)->after('mata_kuliah');
            $table->json('kartu')->after('judul');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kuis_riwayat');

        Schema::table('kuis', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropColumn(['user_id', 'mata_kuliah', 'judul', 'soal', 'skor_terbaik']);
        });

        Schema::table('flashcard', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropColumn(['user_id', 'mata_kuliah', 'judul', 'kartu']);
        });
    }
};

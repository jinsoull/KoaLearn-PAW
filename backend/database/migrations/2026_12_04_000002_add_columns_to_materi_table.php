<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('materi', function (Blueprint $table) {
            $table->foreignId('user_id')->after('id')->constrained()->cascadeOnDelete();
            $table->foreignId('mata_kuliah_id')->constrained('mata_kuliah')->cascadeOnDelete();
            $table->string('nama', 255);
            $table->string('file_path');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->boolean('bookmarked')->default(false);
            $table->index(['user_id', 'mata_kuliah_id']);
        });
    }

    public function down(): void
    {
        Schema::table('materi', function (Blueprint $table) {
            $table->dropIndex(['user_id', 'mata_kuliah_id']);
            $table->dropConstrainedForeignId('mata_kuliah_id');
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn(['nama', 'file_path', 'mime_type', 'file_size', 'bookmarked']);
        });
    }
};

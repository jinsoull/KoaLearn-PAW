<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mata_kuliah', function (Blueprint $table) {
            $table->foreignId('user_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('kode', 30);
            $table->string('nama', 150);
            $table->string('dosen', 150)->nullable();
            $table->string('warna', 7)->default('#2E8555');
            $table->unique(['user_id', 'kode']);
        });
    }

    public function down(): void
    {
        Schema::table('mata_kuliah', function (Blueprint $table) {
            $table->dropUnique(['user_id', 'kode']);
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn(['kode', 'nama', 'dosen', 'warna']);
        });
    }
};

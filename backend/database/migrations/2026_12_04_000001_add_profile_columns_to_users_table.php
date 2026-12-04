<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('display_name', 100)->nullable();
            $table->string('avatar_outfit', 20)->default('none');
            $table->string('avatar_border', 20)->default('none');
            $table->string('avatar_anim', 20)->default('diam');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['display_name', 'avatar_outfit', 'avatar_border', 'avatar_anim']);
        });
    }
};

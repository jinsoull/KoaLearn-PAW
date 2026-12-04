<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kuis extends Model
{
    protected $table = 'kuis';

    protected $fillable = [
        'user_id',
        'mata_kuliah',
        'judul',
        'soal',
        'skor_terbaik',
    ];

    protected $casts = [
        'soal' => 'array',
        'skor_terbaik' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function riwayat(): HasMany
    {
        return $this->hasMany(KuisRiwayat::class, 'kuis_id');
    }
}

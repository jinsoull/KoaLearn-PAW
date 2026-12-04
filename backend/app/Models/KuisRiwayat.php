<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KuisRiwayat extends Model
{
    protected $table = 'kuis_riwayat';

    protected $fillable = [
        'user_id',
        'kuis_id',
        'judul',
        'mata_kuliah',
        'skor',
        'benar',
        'total_soal',
    ];

    protected $casts = [
        'skor' => 'integer',
        'benar' => 'integer',
        'total_soal' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function kuis(): BelongsTo
    {
        return $this->belongsTo(Kuis::class, 'kuis_id');
    }
}

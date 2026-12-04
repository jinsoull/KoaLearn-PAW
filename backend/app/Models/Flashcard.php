<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Flashcard extends Model
{
    protected $table = 'flashcard';

    protected $fillable = [
        'user_id',
        'mata_kuliah',
        'judul',
        'kartu',
    ];

    protected $casts = [
        'kartu' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

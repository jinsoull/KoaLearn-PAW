<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Materi extends Model
{
    protected $table = 'materi';

    protected $fillable = [
        'user_id',
        'mata_kuliah_id',
        'nama',
        'file_path',
        'mime_type',
        'file_size',
        'bookmarked',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'bookmarked' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function mataKuliah(): BelongsTo
    {
        return $this->belongsTo(MataKuliah::class);
    }
}

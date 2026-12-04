<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PomodoroSession extends Model
{
    protected $fillable = [
        'user_id',
        'mata_kuliah',
        'durasi_menit',
        'elapsed_seconds',
        'status',
        'active_since',
        'completed_at',
    ];

    protected $casts = [
        'durasi_menit' => 'integer',
        'elapsed_seconds' => 'integer',
        'active_since' => 'datetime',
        'completed_at' => 'datetime',
    ];
}

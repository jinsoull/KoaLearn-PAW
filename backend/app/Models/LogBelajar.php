<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LogBelajar extends Model
{
    protected $table = 'log_belajar';

    protected $fillable = [
        'user_id',
        'pomodoro_session_id',
        'mata_kuliah',
        'durasi_menit',
        'waktu_selesai',
    ];

    protected $casts = ['waktu_selesai' => 'datetime'];
}

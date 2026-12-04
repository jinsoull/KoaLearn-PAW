<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tugas extends Model
{
    protected $table = 'tugas';

    protected $fillable = ['user_id', 'judul', 'kategori', 'tanggal', 'selesai'];

    protected $casts = [
        'tanggal' => 'date:Y-m-d',
        'selesai' => 'boolean',
    ];
}

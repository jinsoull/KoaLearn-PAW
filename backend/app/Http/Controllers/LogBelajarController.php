<?php

namespace App\Http\Controllers;

use App\Models\LogBelajar;
use Illuminate\Http\Request;

class LogBelajarController extends Controller
{
    public function index(Request $request)
    {
        return LogBelajar::where('user_id', $request->user()->id)
            ->orderByDesc('waktu_selesai')
            ->limit(50)
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'mata_kuliah' => 'nullable|string|max:100',
            'durasi_menit' => 'required|integer|min:1|max:180',
        ]);

        $log = LogBelajar::create($data + [
            'user_id' => $request->user()->id,
            'waktu_selesai' => now(),
        ]);

        return response()->json($log, 201);
    }
}
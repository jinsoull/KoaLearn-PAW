<?php

namespace App\Http\Controllers;

use App\Models\LogBelajar;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LogBelajarController extends Controller
{
    public function index(Request $request)
    {
        return LogBelajar::where('user_id', $request->user()->id)
            ->orderByDesc('waktu_selesai')
            ->limit(50)
            ->get(['id', 'mata_kuliah', 'durasi_menit', 'waktu_selesai']);
    }

    public function store(): JsonResponse
    {
        return response()->json([
            'message' => 'Buat sesi melalui endpoint Pomodoro agar durasi divalidasi server.',
        ], 410);
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    /**
     * Ringkasan Beranda. Nilai null berarti tabel/kolom dari fitur terkait
     * belum dibuat, jadi frontend menampilkan "—".
     *
     * Nama kolom yang diharapkan (samakan dengan PJ fiturnya):
     * materi.user_id, kuis.user_id + kuis.skor,
     * flashcard.user_id + flashcard.hafal, log_belajar.user_id + log_belajar.durasi_menit
     */
    public function summary(Request $request)
    {
        $userId = $request->user()->id;

        $materi = $this->ownedBy('materi', $userId);
        $kuis = $this->ownedBy('kuis', $userId, ['skor']);
        $flashcard = $this->ownedBy('flashcard', $userId, ['hafal']);
        $log = $this->ownedBy('log_belajar', $userId, ['durasi_menit']);

        $skor = $kuis?->avg('skor');

        return response()->json([
            'total_materi' => $materi?->count(),
            'skor_kuis' => $skor === null ? null : (int) round($skor),
            'kartu_hafal' => $flashcard ? (clone $flashcard)->where('hafal', true)->count() : null,
            'total_kartu' => $flashcard?->count(),
            'menit_pomodoro' => $log ? (int) $log->sum('durasi_menit') : null,
        ]);
    }

    private function ownedBy(string $table, int $userId, array $columns = []): ?Builder
    {
        if (! Schema::hasColumns($table, ['user_id', ...$columns])) {
            return null;
        }

        return DB::table($table)->where('user_id', $userId);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Flashcard;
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
     * Nilai ringkasan dihitung dari kepemilikan materi, riwayat kuis,
     * status kartu di kolom JSON, dan log belajar milik pengguna.
     */
    public function summary(Request $request)
    {
        $userId = $request->user()->id;

        $materi = $this->ownedBy('materi', $userId);
        $log = $this->ownedBy('log_belajar', $userId, ['durasi_menit']);
        $hasCourseSchema = Schema::hasColumns('mata_kuliah', ['user_id', 'nama']);
        $courseNames = $hasCourseSchema
            ? DB::table('mata_kuliah')->where('user_id', $userId)->select('nama')
            : null;

        $skor = $courseNames !== null
            && Schema::hasColumns('kuis_riwayat', ['user_id', 'mata_kuliah', 'skor'])
            ? DB::table('kuis_riwayat')
                ->where('user_id', $userId)
                ->whereIn('mata_kuliah', $courseNames)
                ->avg('skor')
            : null;

        $cards = null;
        if ($courseNames !== null && Schema::hasColumns('flashcard', ['user_id', 'mata_kuliah', 'kartu'])) {
            $cards = Flashcard::where('user_id', $userId)
                ->whereIn('mata_kuliah', $courseNames)
                ->get(['kartu'])
                ->flatMap(fn (Flashcard $deck) => $deck->kartu ?? []);
        }

        return response()->json([
            'total_materi' => $materi?->count(),
            'skor_kuis' => $skor === null ? null : (int) round($skor),
            'kartu_hafal' => $cards?->filter(fn (array $card) => (bool) ($card['hafal'] ?? false))->count(),
            'total_kartu' => $cards?->count(),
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

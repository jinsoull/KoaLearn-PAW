<?php

namespace App\Http\Controllers;

use App\Models\KuisRiwayat;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class StreakController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        // 1. Kumpulkan tanggal & menit aktivitas dari riwayat kuis
        $dailyMinutes = [];

        $quizRows = KuisRiwayat::where('user_id', $userId)
            ->selectRaw('DATE(created_at) as tanggal, COUNT(*) as jumlah')
            ->groupBy('tanggal')
            ->get();

        foreach ($quizRows as $row) {
            $date = (string) $row->tanggal;
            $dailyMinutes[$date] = ($dailyMinutes[$date] ?? 0) + ((int) $row->jumlah * 15);
        }

        // 2. Gabungkan otomatis dengan log_belajar jika kolom user_id & durasi sudah tersedia
        if (Schema::hasTable('log_belajar') && Schema::hasColumn('log_belajar', 'user_id')) {
            $durasiCol = Schema::hasColumn('log_belajar', 'durasi_menit')
                ? 'durasi_menit'
                : (Schema::hasColumn('log_belajar', 'durasi') ? 'durasi' : null);

            $logQuery = DB::table('log_belajar')->where('user_id', $userId);
            if ($durasiCol) {
                $logRows = $logQuery
                    ->selectRaw("DATE(created_at) as tanggal, SUM({$durasiCol}) as total_menit")
                    ->groupBy('tanggal')
                    ->get();
                foreach ($logRows as $row) {
                    $date = (string) $row->tanggal;
                    $dailyMinutes[$date] = ($dailyMinutes[$date] ?? 0) + (int) $row->total_menit;
                }
            } else {
                $logRows = $logQuery
                    ->selectRaw('DATE(created_at) as tanggal, COUNT(*) as jumlah')
                    ->groupBy('tanggal')
                    ->get();
                foreach ($logRows as $row) {
                    $date = (string) $row->tanggal;
                    $dailyMinutes[$date] = ($dailyMinutes[$date] ?? 0) + ((int) $row->jumlah * 25);
                }
            }
        }

        // 3. Hitung streak hari berurutan sampai hari ini (reset 0 jika terlewat)
        $today = Carbon::today();
        $todayKey = $today->toDateString();
        $yesterdayKey = $today->copy()->subDay()->toDateString();

        $streakAktif = 0;
        if (isset($dailyMinutes[$todayKey]) || isset($dailyMinutes[$yesterdayKey])) {
            $cursor = isset($dailyMinutes[$todayKey])
                ? $today->copy()
                : $today->copy()->subDay();

            while (isset($dailyMinutes[$cursor->toDateString()])) {
                $streakAktif++;
                $cursor->subDay();
            }
        }

        // 4. Susun rekap 7 hari minggu ini (Senin - Minggu)
        $startOfWeek = $today->copy()->startOfWeek(Carbon::MONDAY);
        $dayMeta = [
            ['key' => 'sen', 'label' => 'Sen', 'expr' => 'calm'],
            ['key' => 'sel', 'label' => 'Sel', 'expr' => 'happy'],
            ['key' => 'rab', 'label' => 'Rab', 'expr' => 'wink'],
            ['key' => 'kam', 'label' => 'Kam', 'expr' => 'alert'],
            ['key' => 'jum', 'label' => 'Jum', 'expr' => 'star'],
            ['key' => 'sab', 'label' => 'Sab', 'expr' => 'cool'],
            ['key' => 'min', 'label' => 'Min', 'expr' => 'zzz'],
        ];

        $mingguIni = [];
        $hariTercapai = 0;

        foreach ($dayMeta as $idx => $meta) {
            $d = $startOfWeek->copy()->addDays($idx);
            $dKey = $d->toDateString();
            $isToday = $dKey === $todayKey;
            $menit = (int) ($dailyMinutes[$dKey] ?? 0);
            $selesai = $menit > 0;
            if ($selesai) {
                $hariTercapai++;
            }

            $mingguIni[] = [
                'key' => $meta['key'],
                'label' => $isToday ? "{$meta['label']} · Hari ini" : $meta['label'],
                'menit' => $menit,
                'selesai' => $selesai,
                'isToday' => $isToday,
                'isRest' => $idx === 6 && !$selesai,
                'expression' => $isToday && $selesai ? 'cool' : ($selesai ? $meta['expr'] : 'zzz'),
            ];
        }

        return response()->json([
            'streak_aktif' => $streakAktif,
            'hari_tercapai' => $hariTercapai,
            'menit_hari_ini' => (int) ($dailyMinutes[$todayKey] ?? 0),
            'minggu_ini' => $mingguIni,
        ]);
    }
}

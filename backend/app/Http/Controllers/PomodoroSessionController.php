<?php

namespace App\Http\Controllers;

use App\Models\LogBelajar;
use App\Models\PomodoroSession;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PomodoroSessionController extends Controller
{
    public function active(Request $request): JsonResponse
    {
        $session = PomodoroSession::where('user_id', $request->user()->id)
            ->whereIn('status', ['running', 'paused'])
            ->latest('id')
            ->first();

        return response()->json([
            'session' => $session ? $this->present($session) : null,
        ]);
    }

    public function start(Request $request): JsonResponse
    {
        $data = $request->validate([
            'mata_kuliah' => [
                'nullable',
                'string',
                'max:150',
                Rule::exists('mata_kuliah', 'nama')->where('user_id', $request->user()->id),
            ],
            'durasi_menit' => ['required', 'integer', 'min:1', 'max:90'],
        ]);

        $session = DB::transaction(function () use ($request, $data) {
            User::whereKey($request->user()->id)->lockForUpdate()->firstOrFail();

            $hasActive = PomodoroSession::where('user_id', $request->user()->id)
                ->whereIn('status', ['running', 'paused'])
                ->lockForUpdate()
                ->exists();

            if ($hasActive) {
                abort(409, 'Selesaikan atau batalkan sesi Pomodoro yang sedang aktif terlebih dahulu.');
            }

            return PomodoroSession::create([
                'user_id' => $request->user()->id,
                'mata_kuliah' => $data['mata_kuliah'] ?? null,
                'durasi_menit' => $data['durasi_menit'],
                'status' => 'running',
                'active_since' => now(),
            ]);
        });

        return response()->json(['session' => $this->present($session)], 201);
    }

    public function pause(Request $request, int $id): JsonResponse
    {
        $session = DB::transaction(function () use ($request, $id) {
            $session = $this->ownedSession($request, $id, true);
            abort_unless($session->status === 'running', 409, 'Sesi tidak sedang berjalan.');

            $session->elapsed_seconds = $this->elapsedSeconds($session);
            $session->active_since = null;
            $session->status = 'paused';
            $session->save();

            return $session;
        });

        return response()->json(['session' => $this->present($session)]);
    }

    public function resume(Request $request, int $id): JsonResponse
    {
        $session = DB::transaction(function () use ($request, $id) {
            $session = $this->ownedSession($request, $id, true);
            abort_unless($session->status === 'paused', 409, 'Sesi tidak sedang dijeda.');

            $session->active_since = now();
            $session->status = 'running';
            $session->save();

            return $session;
        });

        return response()->json(['session' => $this->present($session)]);
    }

    public function complete(Request $request, int $id): JsonResponse
    {
        [$session, $log, $created] = DB::transaction(function () use ($request, $id) {
            $session = $this->ownedSession($request, $id, true);

            if ($session->status === 'completed') {
                $log = LogBelajar::where('pomodoro_session_id', $session->id)->firstOrFail();

                return [$session, $log, false];
            }

            abort_unless(
                in_array($session->status, ['running', 'paused'], true),
                409,
                'Sesi tidak sedang berjalan atau dijeda.',
            );

            $elapsedSeconds = $this->elapsedSeconds($session);
            $requiredSeconds = $session->durasi_menit * 60;

            if ($elapsedSeconds < $requiredSeconds) {
                throw ValidationException::withMessages([
                    'session' => ['Waktu fokus belum mencapai durasi yang ditentukan.'],
                ]);
            }

            $session->elapsed_seconds = $elapsedSeconds;
            $session->active_since = null;
            $session->completed_at = now();
            $session->status = 'completed';
            $session->save();

            $log = LogBelajar::create([
                'user_id' => $session->user_id,
                'pomodoro_session_id' => $session->id,
                'mata_kuliah' => $session->mata_kuliah,
                'durasi_menit' => $session->durasi_menit,
                'waktu_selesai' => $session->completed_at,
            ]);

            return [$session, $log, true];
        });

        return response()->json([
            'session' => $this->present($session),
            'log' => $log,
        ], $created ? 201 : 200);
    }

    public function cancel(Request $request, int $id): Response
    {
        DB::transaction(function () use ($request, $id) {
            $session = $this->ownedSession($request, $id, true);
            abort_unless(
                in_array($session->status, ['running', 'paused'], true),
                409,
                'Sesi yang sudah selesai atau dibatalkan tidak dapat dibatalkan lagi.',
            );

            if ($session->status === 'running') {
                $session->elapsed_seconds = $this->elapsedSeconds($session);
            }

            $session->active_since = null;
            $session->status = 'cancelled';
            $session->save();
        });

        return response()->noContent();
    }

    private function ownedSession(Request $request, int $id, bool $lock): PomodoroSession
    {
        $query = PomodoroSession::where('user_id', $request->user()->id);
        if ($lock) {
            $query->lockForUpdate();
        }

        return $query->findOrFail($id);
    }

    private function elapsedSeconds(PomodoroSession $session): int
    {
        $elapsed = (int) $session->elapsed_seconds;
        if ($session->status !== 'running' || $session->active_since === null) {
            return $elapsed;
        }

        return $elapsed + max(0, now()->getTimestamp() - $session->active_since->getTimestamp());
    }

    private function present(PomodoroSession $session): array
    {
        return [
            'id' => $session->id,
            'mata_kuliah' => $session->mata_kuliah,
            'durasi_menit' => $session->durasi_menit,
            'elapsed_seconds' => $this->elapsedSeconds($session),
            'status' => $session->status,
        ];
    }
}

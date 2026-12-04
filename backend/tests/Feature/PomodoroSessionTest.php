<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PomodoroSessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_focus_log_requires_server_elapsed_time_and_completion_is_idempotent(): void
    {
        $user = User::factory()->create();
        $user->mataKuliah()->create([
            'kode' => 'BD-01',
            'nama' => 'Basis Data',
            'warna' => '#2E8555',
        ]);
        Sanctum::actingAs($user);
        Carbon::setTestNow('2026-12-04 10:00:00');

        try {
            $session = $this->postJson('/api/pomodoro/sessions', [
                'mata_kuliah' => 'Basis Data',
                'durasi_menit' => 1,
            ])->assertCreated();
            $sessionId = $session->json('session.id');

            $this->postJson("/api/pomodoro/sessions/{$sessionId}/complete")
                ->assertUnprocessable();
            $this->assertDatabaseCount('log_belajar', 0);

            Carbon::setTestNow('2026-12-04 10:01:00');
            $this->postJson("/api/pomodoro/sessions/{$sessionId}/complete")
                ->assertCreated()
                ->assertJsonPath('log.durasi_menit', 1)
                ->assertJsonPath('log.mata_kuliah', 'Basis Data');

            $this->postJson("/api/pomodoro/sessions/{$sessionId}/complete")
                ->assertOk();
            $this->assertDatabaseCount('log_belajar', 1);
            $this->getJson('/api/streak')
                ->assertOk()
                ->assertJsonPath('menit_hari_ini', 1);
            $this->postJson('/api/log-belajar')
                ->assertStatus(410)
                ->assertJsonPath('message', 'Buat sesi melalui endpoint Pomodoro agar durasi divalidasi server.');
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_paused_time_is_not_counted_and_sessions_are_user_scoped(): void
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);
        Carbon::setTestNow('2026-12-04 10:00:00');

        try {
            $session = $this->postJson('/api/pomodoro/sessions', [
                'durasi_menit' => 1,
            ])->assertCreated();
            $sessionId = $session->json('session.id');

            Carbon::setTestNow('2026-12-04 10:00:30');
            $this->postJson("/api/pomodoro/sessions/{$sessionId}/pause")
                ->assertOk()
                ->assertJsonPath('session.elapsed_seconds', 30);

            $this->postJson('/api/pomodoro/sessions', [
                'durasi_menit' => 1,
            ])->assertStatus(409);

            Carbon::setTestNow('2026-12-04 10:10:30');
            $this->postJson("/api/pomodoro/sessions/{$sessionId}/resume")
                ->assertOk()
                ->assertJsonPath('session.elapsed_seconds', 30);

            $otherUser = User::factory()->create();
            Sanctum::actingAs($otherUser);
            $this->getJson('/api/pomodoro/sessions/active')
                ->assertOk()
                ->assertJsonPath('session', null);
            $this->postJson("/api/pomodoro/sessions/{$sessionId}/pause")
                ->assertNotFound();

            Sanctum::actingAs($owner);
            Carbon::setTestNow('2026-12-04 10:11:00');
            $this->postJson("/api/pomodoro/sessions/{$sessionId}/complete")
                ->assertCreated();
            $this->assertDatabaseCount('log_belajar', 1);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_session_endpoints_require_authentication_and_validate_duration(): void
    {
        $this->postJson('/api/pomodoro/sessions', ['durasi_menit' => 0])
            ->assertUnauthorized();

        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->postJson('/api/pomodoro/sessions', ['durasi_menit' => 91])
            ->assertUnprocessable();
    }

    public function test_session_rejects_a_course_not_registered_to_the_user(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/pomodoro/sessions', [
            'mata_kuliah' => 'Basis Data',
            'durasi_menit' => 25,
        ])->assertUnprocessable();
    }

    public function test_running_session_can_be_cancelled_without_creating_a_log(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $session = $this->postJson('/api/pomodoro/sessions', [
            'durasi_menit' => 25,
        ])->assertCreated();
        $sessionId = $session->json('session.id');

        $this->deleteJson("/api/pomodoro/sessions/{$sessionId}")
            ->assertNoContent();

        $this->getJson('/api/pomodoro/sessions/active')
            ->assertOk()
            ->assertJsonPath('session', null);
        $this->assertDatabaseCount('log_belajar', 0);
    }
}

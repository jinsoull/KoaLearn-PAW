<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardSummaryTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_summary_uses_quiz_history_and_flashcard_json(): void
    {
        $user = User::factory()->create();
        $user->mataKuliah()->create([
            'kode' => 'BD-01',
            'nama' => 'Basis Data',
            'warna' => '#2E8555',
        ]);
        Sanctum::actingAs($user);

        $quiz = $this->postJson('/api/kuis', [
            'mata_kuliah' => 'Basis Data',
            'judul' => 'Kuis dashboard',
            'soal' => [
                [
                    'pertanyaan' => 'Soal satu?',
                    'opsi' => [
                        ['kode' => 'A', 'teks' => 'Benar'],
                        ['kode' => 'B', 'teks' => 'Salah'],
                    ],
                    'kunci' => 'A',
                ],
                [
                    'pertanyaan' => 'Soal dua?',
                    'opsi' => [
                        ['kode' => 'A', 'teks' => 'Salah'],
                        ['kode' => 'B', 'teks' => 'Benar'],
                    ],
                    'kunci' => 'B',
                ],
            ],
        ])->assertCreated();
        $this->postJson('/api/kuis/'.$quiz->json('kuis.id').'/submit', [
            'jawaban' => [1 => 'A', 2 => 'A'],
        ])->assertCreated();

        $deck = $this->postJson('/api/flashcard', [
            'judul' => 'Kartu dashboard',
            'mata_kuliah' => 'Basis Data',
            'kartu' => [
                ['depan' => 'A', 'belakang' => 'Jawaban A'],
                ['depan' => 'B', 'belakang' => 'Jawaban B'],
            ],
        ])->assertCreated();
        $this->patchJson('/api/flashcard/'.$deck->json('deck.id').'/status', [
            'kartu_id' => 1,
            'hafal' => true,
        ])->assertOk();

        $this->getJson('/api/dashboard/summary')
            ->assertOk()
            ->assertJsonPath('total_materi', 0)
            ->assertJsonPath('skor_kuis', 50)
            ->assertJsonPath('kartu_hafal', 1)
            ->assertJsonPath('total_kartu', 2)
            ->assertJsonPath('menit_pomodoro', 0);
    }
}

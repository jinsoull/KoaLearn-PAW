<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class KuisFlashcardStreakTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_user_cannot_access_kuis_flashcard_or_streak(): void
    {
        $this->getJson('/api/kuis')->assertStatus(401);
        $this->getJson('/api/flashcard')->assertStatus(401);
        $this->getJson('/api/streak')->assertStatus(401);
    }

    public function test_user_can_create_submit_quiz_and_increment_streak(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        // Buat kuis dengan 2 soal
        $createRes = $this->postJson('/api/kuis', [
            'mata_kuliah' => 'Basis Data',
            'judul' => 'Uji Normalisasi',
            'soal' => [
                [
                    'pertanyaan' => 'Syarat 1NF?',
                    'opsi' => [
                        ['kode' => 'A', 'teks' => 'Nilai atomik'],
                        ['kode' => 'B', 'teks' => 'Ada multivalue'],
                    ],
                    'kunci' => 'A',
                ],
                [
                    'pertanyaan' => 'Syarat 2NF?',
                    'opsi' => [
                        ['kode' => 'A', 'teks' => 'Ada parsial'],
                        ['kode' => 'B', 'teks' => 'Tidak ada ketergantungan parsial'],
                    ],
                    'kunci' => 'B',
                ],
            ],
        ]);

        $createRes->assertStatus(201);
        $kuisId = $createRes->json('kuis.id');

        // Submit 1 benar dan 1 salah -> skor harus 50
        $submitRes = $this->postJson("/api/kuis/{$kuisId}/submit", [
            'jawaban' => [
                1 => 'A',
                2 => 'A',
            ],
        ]);

        $submitRes->assertStatus(201)
            ->assertJsonPath('skor', 50)
            ->assertJsonPath('benar', 1)
            ->assertJsonPath('salah', 1);

        // Cek query Streak Belajar -> minimal 1 hari aktif
        $streakRes = $this->getJson('/api/streak');
        $streakRes->assertStatus(200)
            ->assertJsonPath('streak_aktif', 1)
            ->assertJsonCount(7, 'minggu_ini');
    }

    public function test_user_can_create_flashcard_deck_and_update_mastery_status(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $createRes = $this->postJson('/api/flashcard', [
            'judul' => 'Istilah SQL',
            'mata_kuliah' => 'Basis Data',
            'kartu' => [
                ['depan' => 'PRIMARY KEY', 'belakang' => 'Pengidentifikasi unik setiap baris'],
                ['depan' => 'FOREIGN KEY', 'belakang' => 'Penghubung relasi antar tabel'],
            ],
        ]);

        $createRes->assertStatus(201);
        $deckId = $createRes->json('deck.id');

        $patchRes = $this->patchJson("/api/flashcard/{$deckId}/status", [
            'kartu_id' => 1,
            'hafal' => true,
        ]);

        $patchRes->assertStatus(200)
            ->assertJsonPath('deck.kartu.0.hafal', true)
            ->assertJsonPath('deck.kartu.1.hafal', false);
    }
}

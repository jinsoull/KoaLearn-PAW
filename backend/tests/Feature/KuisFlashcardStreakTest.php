<?php

namespace Tests\Feature;

use App\Models\Flashcard;
use App\Models\Kuis;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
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
        $this->createCourse($user);
        Sanctum::actingAs($user);

        // Buat kuis dengan 2 soal
        $createRes = $this->postJson('/api/kuis', [
            'mata_kuliah' => 'Basis Data',
            'judul' => 'Uji Normalisasi',
            'soal' => [
                [
                    'pertanyaan' => 'Syarat 1NF?',
                    'opsi' => [
                        ['kode' => 'A', 'teks' => 'Nilai atomik', 'kunci' => 'A'],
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
        $createRes->assertJsonMissingPath('kuis.soal.0.kunci');
        $createRes->assertJsonMissingPath('kuis.soal.0.opsi.0.kunci');
        $kuisId = $createRes->json('kuis.id');

        $this->getJson('/api/kuis')
            ->assertOk()
            ->assertJsonMissingPath('kuis.0.soal.0.kunci');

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
            ->assertJsonPath('salah', 1)
            ->assertJsonPath('review.0.kunci', 'A')
            ->assertJsonPath('review.0.benar', true);

        // Cek query Streak Belajar -> minimal 1 hari aktif
        $streakRes = $this->getJson('/api/streak');
        $streakRes->assertStatus(200)
            ->assertJsonPath('streak_aktif', 1)
            ->assertJsonPath('menit_hari_ini', 0)
            ->assertJsonCount(7, 'minggu_ini');
    }

    public function test_empty_users_are_not_given_fake_quiz_history_or_flashcards(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/kuis')
            ->assertOk()
            ->assertExactJson(['kuis' => [], 'riwayat' => []]);
        $this->getJson('/api/flashcard')
            ->assertOk()
            ->assertExactJson(['decks' => []]);
    }

    public function test_quiz_update_revalidates_nested_questions_and_unknown_answers_are_rejected(): void
    {
        $user = User::factory()->create();
        $this->createCourse($user);
        Sanctum::actingAs($user);

        $quiz = $this->postJson('/api/kuis', [
            'mata_kuliah' => 'Basis Data',
            'judul' => 'Uji validasi',
            'soal' => [[
                'pertanyaan' => 'Soal?',
                'opsi' => [
                    ['kode' => 'A', 'teks' => 'Satu'],
                    ['kode' => 'B', 'teks' => 'Dua'],
                ],
                'kunci' => 'A',
            ]],
        ])->assertCreated();
        $quizId = $quiz->json('kuis.id');

        $this->putJson("/api/kuis/{$quizId}", [
            'soal' => [['pertanyaan' => 'Soal tidak lengkap']],
        ])->assertUnprocessable();

        $this->postJson("/api/kuis/{$quizId}/submit", [
            'jawaban' => [999 => 'A'],
        ])->assertUnprocessable();

        $this->assertDatabaseCount('kuis_riwayat', 0);
    }

    public function test_user_can_create_flashcard_deck_and_update_mastery_status(): void
    {
        $user = User::factory()->create();
        $this->createCourse($user);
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

        $this->patchJson("/api/flashcard/{$deckId}/status", [
            'kartu_id' => 999,
            'hafal' => true,
        ])->assertNotFound();
    }

    public function test_quizzes_and_flashcards_require_the_users_registered_course(): void
    {
        $user = User::factory()->create();
        $this->createCourse($user, 'Basis Data');
        Sanctum::actingAs($user);

        $quizPayload = [
            'mata_kuliah' => 'Pemrograman Web',
            'judul' => 'Kuis tidak terdaftar',
            'soal' => [[
                'pertanyaan' => 'Soal?',
                'opsi' => [
                    ['kode' => 'A', 'teks' => 'Satu'],
                    ['kode' => 'B', 'teks' => 'Dua'],
                ],
                'kunci' => 'A',
            ]],
        ];
        $this->postJson('/api/kuis', $quizPayload)->assertUnprocessable();
        $this->postJson('/api/flashcard', [
            'judul' => 'Kartu tidak terdaftar',
            'mata_kuliah' => 'Pemrograman Web',
            'kartu' => [['depan' => 'Istilah', 'belakang' => 'Makna']],
        ])->assertUnprocessable();

        $this->postJson('/api/kuis', [
            ...$quizPayload,
            'mata_kuliah' => 'Basis Data',
        ])->assertCreated();
        $this->postJson('/api/flashcard', [
            'judul' => 'Kartu Basis Data',
            'mata_kuliah' => 'Basis Data',
            'kartu' => [['depan' => 'Istilah', 'belakang' => 'Makna']],
        ])->assertCreated();

        Kuis::create([
            'user_id' => $user->id,
            'mata_kuliah' => 'Mata Kuliah Lama',
            'judul' => 'Kuis lama',
            'soal' => [],
        ]);
        Flashcard::create([
            'user_id' => $user->id,
            'mata_kuliah' => 'Mata Kuliah Lama',
            'judul' => 'Kartu lama',
            'kartu' => [],
        ]);
        $this->getJson('/api/kuis')->assertJsonCount(1, 'kuis');
        $this->getJson('/api/flashcard')->assertJsonCount(1, 'decks');

        $otherUser = User::factory()->create();
        Sanctum::actingAs($otherUser);
        $this->getJson('/api/kuis')->assertOk()->assertExactJson(['kuis' => [], 'riwayat' => []]);
        $this->getJson('/api/flashcard')->assertOk()->assertExactJson(['decks' => []]);
    }

    public function test_unregistered_demo_quiz_history_does_not_create_a_fake_streak(): void
    {
        $user = User::factory()->create();
        $quiz = Kuis::create([
            'user_id' => $user->id,
            'mata_kuliah' => 'Mata Kuliah Lama',
            'judul' => 'Kuis lama',
            'soal' => [],
        ]);
        DB::table('kuis_riwayat')->insert([
            'user_id' => $user->id,
            'kuis_id' => $quiz->id,
            'judul' => $quiz->judul,
            'mata_kuliah' => $quiz->mata_kuliah,
            'skor' => 100,
            'benar' => 1,
            'total_soal' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($user);

        $this->getJson('/api/streak')
            ->assertOk()
            ->assertJsonPath('streak_aktif', 0)
            ->assertJsonPath('hari_tercapai', 0);
    }

    private function createCourse(User $user, string $name = 'Basis Data'): void
    {
        $user->mataKuliah()->create([
            'kode' => strtoupper(substr(md5($name), 0, 8)),
            'nama' => $name,
            'warna' => '#2E8555',
        ]);
    }
}

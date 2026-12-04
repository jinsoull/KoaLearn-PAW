<?php

namespace Tests\Feature;

use App\Models\Materi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MateriQuizGenerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_generate_and_save_a_quiz_from_a_selected_pdf(): void
    {
        Storage::fake('local');
        config(['services.gemini.api_key' => 'test-key']);
        Http::fake([
            'generativelanguage.googleapis.com/v1beta/interactions' => Http::response([
                'steps' => [[
                    'type' => 'model_output',
                    'content' => [[
                        'type' => 'text',
                        'text' => json_encode([
                            'questions' => [[
                                'pertanyaan' => 'Apa tujuan normalisasi?',
                                'opsi' => [
                                    ['kode' => 'A', 'teks' => 'Mengurangi redundansi'],
                                    ['kode' => 'B', 'teks' => 'Menghapus semua tabel'],
                                    ['kode' => 'C', 'teks' => 'Mengganti primary key'],
                                    ['kode' => 'D', 'teks' => 'Menyimpan file'],
                                ],
                                'kunci' => 'A',
                            ]],
                        ]),
                    ]],
                ]],
            ]),
        ]);

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertCreated()
            ->assertJsonPath('kuis.mataKuliah', 'Basis Data')
            ->assertJsonPath('kuis.soal.0.pertanyaan', 'Apa tujuan normalisasi?')
            ->assertJsonMissingPath('kuis.soal.0.kunci')
            ->assertJsonMissingPath('kuis.soal.0.opsi.0.kunci');

        $this->assertDatabaseHas('kuis', [
            'user_id' => $user->id,
            'mata_kuliah' => 'Basis Data',
            'judul' => 'Catatan.pdf - Kuis AI',
        ]);

        Http::assertSent(function (ClientRequest $request) {
            $input = $request->data()['input'] ?? [];

            return $request->hasHeader('x-goog-api-key', 'test-key')
                && ($request->data()['store'] ?? true) === false
                && ($input[0]['type'] ?? null) === 'document'
                && ($input[0]['mime_type'] ?? null) === 'application/pdf'
                && ($input[0]['data'] ?? null) === base64_encode('test pdf content');
        });
    }

    public function test_generation_requires_user_consent_valid_count_and_material_ownership(): void
    {
        Storage::fake('local');
        Http::fake();

        $owner = User::factory()->create();
        $materi = $this->createPdfMaterial($owner);

        Sanctum::actingAs($owner);
        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 5,
            'confirm_external_processing' => false,
        ])->assertUnprocessable();

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 21,
            'confirm_external_processing' => true,
        ])->assertUnprocessable();

        $otherUser = User::factory()->create();
        Sanctum::actingAs($otherUser);
        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 5,
            'confirm_external_processing' => true,
        ])->assertNotFound();

        Http::assertNothingSent();
        $this->assertDatabaseCount('kuis', 0);
    }

    public function test_owner_can_generate_a_quiz_from_a_selected_png(): void
    {
        Storage::fake('local');
        config(['services.gemini.api_key' => 'test-key']);
        Http::fake([
            'generativelanguage.googleapis.com/v1beta/interactions' => Http::response(
                $this->successfulGeminiResponse()
            ),
        ]);

        $user = User::factory()->create();
        $materi = $this->createMaterial($user, 'image/png', 'Diagram.png', 'png test content');
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertCreated();

        Http::assertSent(function (ClientRequest $request) {
            $input = $request->data()['input'] ?? [];

            return ($input[0]['type'] ?? null) === 'image'
                && ($input[0]['mime_type'] ?? null) === 'image/png'
                && ($input[0]['data'] ?? null) === base64_encode('png test content');
        });
    }

    public function test_invalid_gemini_output_returns_a_gateway_error_without_saving_a_quiz(): void
    {
        Storage::fake('local');
        config(['services.gemini.api_key' => 'test-key']);
        Http::fake([
            'generativelanguage.googleapis.com/v1beta/interactions' => Http::response([
                'output_text' => json_encode(['questions' => []]),
            ]),
        ]);

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertStatus(502);

        $this->assertDatabaseCount('kuis', 0);
    }

    public function test_non_object_gemini_response_returns_a_gateway_error_without_saving_a_quiz(): void
    {
        Storage::fake('local');
        config(['services.gemini.api_key' => 'test-key']);
        Http::fake([
            'generativelanguage.googleapis.com/v1beta/interactions' => Http::response(
                '"not-an-object"',
                200,
                ['Content-Type' => 'application/json'],
            ),
        ]);

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertStatus(502);

        $this->assertDatabaseCount('kuis', 0);
    }

    public function test_gemini_unavailable_response_returns_a_retryable_message(): void
    {
        Storage::fake('local');
        config([
            'services.gemini.api_key' => 'test-key',
            'services.gemini.model' => 'gemini-3.5-flash-lite',
            'services.gemini.fallback_models' => [],
        ]);
        Http::fake([
            'generativelanguage.googleapis.com/v1beta/interactions' => Http::sequence()
                ->push([], 503)
                ->push([], 503),
        ]);

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertStatus(503)
            ->assertJsonPath('message', 'Layanan Gemini sedang sibuk atau sementara tidak tersedia. Tunggu sebentar lalu coba lagi.');

        Http::assertSentCount(2);
        $this->assertDatabaseCount('kuis', 0);
    }

    public function test_gemini_retries_primary_model_then_falls_back_on_503(): void
    {
        Storage::fake('local');
        config([
            'services.gemini.api_key' => 'test-key',
            'services.gemini.model' => 'gemini-3.5-flash-lite',
            'services.gemini.fallback_models' => [
                'gemini-3.1-flash-lite',
                'gemini-3.6-flash',
            ],
        ]);

        $requestedModels = [];
        Http::fake(function (ClientRequest $request) use (&$requestedModels) {
            $model = $request->data()['model'];
            $requestedModels[] = $model;

            if ($model === 'gemini-3.5-flash-lite' || $model === 'gemini-3.1-flash-lite') {
                return Http::response([], 503);
            }

            return Http::response($this->successfulGeminiResponse());
        });

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertCreated()
            ->assertJsonPath('kuis.soal.0.pertanyaan', 'Apa tujuan normalisasi?');

        $this->assertSame([
            'gemini-3.5-flash-lite',
            'gemini-3.5-flash-lite',
            'gemini-3.1-flash-lite',
            'gemini-3.6-flash',
        ], $requestedModels);
        $this->assertDatabaseCount('kuis', 1);
    }

    public function test_gemini_timeout_returns_a_clear_retry_message(): void
    {
        Storage::fake('local');
        config(['services.gemini.api_key' => 'test-key']);
        Http::fake(function () {
            throw new ConnectionException('cURL error 28: Operation timed out');
        });

        $user = User::factory()->create();
        $materi = $this->createPdfMaterial($user);
        Sanctum::actingAs($user);

        $this->postJson("/api/materi/{$materi->id}/generate-quiz", [
            'question_count' => 1,
            'confirm_external_processing' => true,
        ])->assertStatus(504)
            ->assertJsonPath('message', 'Gemini tidak merespons dalam 90 detik. Coba materi yang lebih kecil atau ulangi beberapa saat lagi.');

        $this->assertDatabaseCount('kuis', 0);
    }

    private function createPdfMaterial(User $user): Materi
    {
        return $this->createMaterial($user, 'application/pdf', 'Catatan.pdf', 'test pdf content');
    }

    private function createMaterial(User $user, string $mimeType, string $name, string $content): Materi
    {
        $course = $user->mataKuliah()->create([
            'kode' => 'DB-01',
            'nama' => 'Basis Data',
            'warna' => '#2E8555',
        ]);
        $path = "materi/{$user->id}/{$name}";
        Storage::disk('local')->put($path, $content);

        return $user->materi()->create([
            'mata_kuliah_id' => $course->id,
            'nama' => $name,
            'file_path' => $path,
            'mime_type' => $mimeType,
            'file_size' => strlen($content),
        ]);
    }

    private function successfulGeminiResponse(): array
    {
        return [
            'steps' => [[
                'type' => 'model_output',
                'content' => [[
                    'type' => 'text',
                    'text' => json_encode([
                        'questions' => [[
                            'pertanyaan' => 'Apa tujuan normalisasi?',
                            'opsi' => [
                                ['kode' => 'A', 'teks' => 'Mengurangi redundansi'],
                                ['kode' => 'B', 'teks' => 'Menghapus semua tabel'],
                                ['kode' => 'C', 'teks' => 'Mengganti primary key'],
                                ['kode' => 'D', 'teks' => 'Menyimpan file'],
                            ],
                            'kunci' => 'A',
                        ]],
                    ]),
                ]],
            ]],
        ];
    }
}

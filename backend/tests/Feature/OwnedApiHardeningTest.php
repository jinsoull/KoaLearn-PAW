<?php

namespace Tests\Feature;

use App\Models\Materi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OwnedApiHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_courses_created_by_a_user_are_persisted_only_for_that_account(): void
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);

        $created = $this->postJson('/api/mata-kuliah', [
            'kode' => 'CIF61020',
            'nama' => 'Jaringan Komputer',
            'dosen' => 'Tim Dosen',
        ])->assertCreated()
            ->assertJsonPath('data.kode', 'CIF61020')
            ->assertJsonPath('data.nama', 'Jaringan Komputer');

        $this->getJson('/api/mata-kuliah')
            ->assertOk()
            ->assertJsonPath('data.0.id', $created->json('data.id'));

        $this->postJson('/api/mata-kuliah', [
            'kode' => 'CIF61020',
            'nama' => 'Kode duplikat',
        ])->assertUnprocessable();

        $otherUser = User::factory()->create();
        Sanctum::actingAs($otherUser);
        $this->getJson('/api/mata-kuliah')
            ->assertOk()
            ->assertExactJson(['data' => []]);
    }

    public function test_task_reads_and_mutations_are_scoped_to_the_owner(): void
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);
        $task = $this->postJson('/api/tugas', [
            'judul' => 'Kumpulkan laporan',
            'kategori' => 'Tugas',
            'tanggal' => '2026-12-10',
        ])->assertCreated();
        $taskId = $task->json('id');

        $otherUser = User::factory()->create();
        Sanctum::actingAs($otherUser);
        $this->getJson('/api/tugas')->assertOk()->assertExactJson([]);
        $this->patchJson("/api/tugas/{$taskId}", ['selesai' => true])->assertNotFound();
        $this->deleteJson("/api/tugas/{$taskId}")->assertNotFound();

        Sanctum::actingAs($owner);
        $this->patchJson("/api/tugas/{$taskId}", ['kategori' => 'INVALID'])
            ->assertUnprocessable();
        $this->assertDatabaseHas('tugas', ['id' => $taskId, 'selesai' => false]);
    }

    public function test_material_filter_upload_and_file_access_are_user_scoped(): void
    {
        Storage::fake('local');
        $owner = User::factory()->create();
        $course = $owner->mataKuliah()->create([
            'kode' => 'DB-01',
            'nama' => 'Basis Data',
            'warna' => '#2E8555',
        ]);
        Sanctum::actingAs($owner);

        $upload = $this->postJson('/api/materi', [
            'mata_kuliah' => 'Basis Data',
            'nama' => 'Catatan basis data',
            'file' => UploadedFile::fake()->create('catatan.pdf', 1, 'application/pdf'),
        ])->assertCreated()
            ->assertJsonPath('data.tipe', 'PDF')
            ->assertJsonPath('data.ukuran', 1024);
        $materiId = $upload->json('data.id');
        $materi = Materi::findOrFail($materiId);

        $this->getJson('/api/materi?bookmarked=not-a-boolean')
            ->assertUnprocessable();
        $this->getJson('/api/materi?mata_kuliah_id=999999')
            ->assertUnprocessable();

        $otherUser = User::factory()->create();
        Sanctum::actingAs($otherUser);
        $this->getJson('/api/materi')->assertOk()->assertExactJson(['data' => []]);
        $this->getJson("/api/materi/{$materiId}/file")->assertNotFound();

        Storage::disk('local')->delete($materi->file_path);
        Sanctum::actingAs($owner);
        $this->deleteJson("/api/materi/{$materiId}")->assertNoContent();
        $this->assertDatabaseMissing('materi', ['id' => $materiId]);
    }
}

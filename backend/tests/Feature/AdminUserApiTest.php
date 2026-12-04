<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminUserApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_endpoints_require_authenticated_admin(): void
    {
        $this->getJson('/api/admin/users')->assertUnauthorized();

        $student = User::factory()->create(['role' => 'mahasiswa']);
        Sanctum::actingAs($student);

        $this->getJson('/api/admin/users')->assertForbidden();
    }

    public function test_admin_can_list_users_change_roles_and_delete_users(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'mahasiswa']);
        Sanctum::actingAs($admin);

        $this->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissingPath('data.0.password');

        $this->patchJson("/api/admin/users/{$student->id}", ['role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');

        $this->deleteJson("/api/admin/users/{$student->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('users', ['id' => $student->id]);
    }

    public function test_last_admin_cannot_be_demoted_or_deleted(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->patchJson("/api/admin/users/{$admin->id}", ['role' => 'mahasiswa'])
            ->assertUnprocessable();

        $this->deleteJson("/api/admin/users/{$admin->id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'role' => 'admin',
        ]);
    }
}

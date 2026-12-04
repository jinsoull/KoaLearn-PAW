<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_avatar_accepts_unlocked_options_and_rejects_locked_options(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/profil/avatar', [
            'display_name' => 'Cici',
            'avatar_outfit' => 'hoodie',
            'avatar_border' => 'cahaya',
            'avatar_anim' => 'kilau',
        ])->assertOk()
            ->assertJsonPath('user.display_name', 'Cici')
            ->assertJsonPath('user.avatar_outfit', 'hoodie')
            ->assertJsonPath('user.avatar_border', 'cahaya')
            ->assertJsonPath('user.avatar_anim', 'kilau');

        $this->putJson('/api/profil/avatar', [
            'display_name' => 'Cici',
            'avatar_outfit' => 'topi',
            'avatar_border' => 'aurora',
            'avatar_anim' => 'diam',
        ])->assertUnprocessable();

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'avatar_outfit' => 'hoodie',
            'avatar_border' => 'cahaya',
        ]);
    }

    public function test_account_password_change_requires_the_current_password(): void
    {
        $user = User::factory()->create([
            'password' => Hash::make('old-password'),
        ]);
        Sanctum::actingAs($user);

        $payload = [
            'name' => $user->name,
            'email' => $user->email,
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ];

        $this->putJson('/api/profil', $payload)->assertUnprocessable();
        $this->assertTrue(Hash::check('old-password', $user->fresh()->password));

        $payload['current_password'] = 'old-password';
        $this->putJson('/api/profil', $payload)
            ->assertOk()
            ->assertJsonPath('user.email', $user->email);

        $this->assertTrue(Hash::check('new-password', $user->fresh()->password));
    }
}

<?php

use App\Enums\StatutVerification;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('registers a client and returns a bearer token', function (): void {
    $response = $this->postJson('/api/v1/auth/register', [
        'nom' => 'Mansouri',
        'prenom' => 'Yasmine',
        'email' => 'yasmine@example.tn',
        'password' => 'secret1234',
        'password_confirmation' => 'secret1234',
        'telephone' => '+216 20 123 456',
        'gouvernorat' => 'Sfax',
        'role' => 'client',
        'adresse_par_defaut' => 'Avenue Habib Bourguiba, Sfax',
    ]);

    $response->assertCreated()
        ->assertJsonPath('user.email', 'yasmine@example.tn')
        ->assertJsonPath('user.role', 'client')
        ->assertJsonStructure(['token', 'token_type', 'user']);

    $this->assertDatabaseHas('users', [
        'email' => 'yasmine@example.tn',
        'role' => UserRole::Client->value,
    ]);
});

it('registers an agriculteur with an unverified farm profile', function (): void {
    $response = $this->postJson('/api/v1/auth/register', [
        'nom' => 'Ayadi',
        'prenom' => 'Sami',
        'email' => 'sami@farm.tn',
        'password' => 'secret1234',
        'password_confirmation' => 'secret1234',
        'gouvernorat' => 'Nabeul',
        'role' => 'agriculteur',
        'nom_exploitation' => 'Ferme Les Oliviers',
        'delegation' => 'Grombalia',
        'adresse_exploitation' => 'Route de Tunis Km 5',
    ]);

    $response->assertCreated()
        ->assertJsonPath('user.role', 'agriculteur')
        ->assertJsonPath('user.profil_agriculteur.statut_verification', StatutVerification::EnAttente->value)
        ->assertJsonPath('user.profil_agriculteur.badge_verifie', false);
});

it('rejects self-registration as administrateur', function (): void {
    $response = $this->postJson('/api/v1/auth/register', [
        'nom' => 'Fake',
        'prenom' => 'Admin',
        'email' => 'admin-fake@example.tn',
        'password' => 'secret1234',
        'password_confirmation' => 'secret1234',
        'gouvernorat' => 'Tunis',
        'role' => 'administrateur',
    ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['role']);
});

it('logs in, fetches me, updates profile, and revokes token on logout', function (): void {
    $user = User::factory()->client()->create([
        'email' => 'client@test.tn',
        'password' => 'password123',
    ]);

    $login = $this->postJson('/api/v1/auth/login', [
        'email' => 'client@test.tn',
        'password' => 'password123',
    ])->assertOk();

    $token = $login->json('token');

    $this->withToken($token)
        ->getJson('/api/v1/auth/me')
        ->assertOk()
        ->assertJsonPath('user.id', $user->id);

    $this->withToken($token)
        ->putJson('/api/v1/auth/profile', [
            'gouvernorat' => 'Sousse',
            'adresse_par_defaut' => 'Sahloul, Sousse',
        ])
        ->assertOk()
        ->assertJsonPath('user.gouvernorat', 'Sousse');

    $this->withToken($token)
        ->postJson('/api/v1/auth/logout')
        ->assertOk();

    $this->assertDatabaseCount('api_tokens', 0);

    $this->withToken($token)
        ->getJson('/api/v1/auth/me')
        ->assertUnauthorized();
});

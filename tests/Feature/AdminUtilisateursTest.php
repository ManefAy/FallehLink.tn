<?php

use App\Models\ArticleVendable;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('suspends a farmer, revokes access and hides the listings', function (): void {
    $admin = User::factory()->administrateur()->create();
    $farmer = User::factory()->agriculteur()->create(['email' => 'fellah@test.tn']);
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id]);
    $article = ArticleVendable::factory()->create(['agriculteur_id' => $farmer->id, 'stock_disponible' => 10]);
    $token = $farmer->createApiToken();

    $this->getJson('/api/v1/articles')->assertOk()->assertJsonFragment(['id' => $article->id]);

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/utilisateurs/{$farmer->id}/suspension", ['suspendu' => true])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('motif');

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/utilisateurs/{$farmer->id}/suspension", [
            'suspendu' => true,
            'motif' => 'Produits non conformes',
        ])
        ->assertOk()
        ->assertJsonPath('utilisateur.actif', false)
        ->assertJsonPath('utilisateur.motif_suspension', 'Produits non conformes');

    expect($farmer->apiTokens()->count())->toBe(0);
    $this->app['auth']->forgetGuards();

    $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();

    $this->postJson('/api/v1/auth/login', ['email' => 'fellah@test.tn', 'password' => 'password'])
        ->assertForbidden()
        ->assertJsonPath('message', 'Ce compte est suspendu : Produits non conformes');

    $this->getJson('/api/v1/articles')->assertOk()->assertJsonMissing(['id' => $article->id]);

    $this->actingAs($admin, 'api')
        ->getJson('/api/v1/admin/utilisateurs?actif=0')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/utilisateurs/{$farmer->id}/suspension", ['suspendu' => false])
        ->assertOk()
        ->assertJsonPath('utilisateur.actif', true);
});

it('never suspends an administrator and is admin only', function (): void {
    $admin = User::factory()->administrateur()->create();
    $client = User::factory()->client()->create();

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/utilisateurs/{$admin->id}/suspension", ['suspendu' => true, 'motif' => 'x'])
        ->assertUnprocessable();

    $this->actingAs($client, 'api')
        ->getJson('/api/v1/admin/utilisateurs')
        ->assertForbidden();
});

it('keeps a listing hidden by the admin from being republished by the farmer', function (): void {
    $admin = User::factory()->administrateur()->create();
    $farmer = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id]);
    $article = ArticleVendable::factory()->create(['agriculteur_id' => $farmer->id]);

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/articles/{$article->id}/moderation", ['est_actif' => false, 'motif' => 'Photo trompeuse'])
        ->assertOk()
        ->assertJsonPath('article.motif_moderation', 'Photo trompeuse');

    $this->actingAs($farmer, 'api')
        ->putJson("/api/v1/agriculteur/articles/{$article->id}", ['est_actif' => true])
        ->assertUnprocessable();

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/articles/{$article->id}/moderation", ['est_actif' => true])
        ->assertOk()
        ->assertJsonPath('article.masque_par_admin', false);
});

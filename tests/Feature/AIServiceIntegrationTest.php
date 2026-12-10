<?php

use App\Enums\StatutServiceIA;
use App\Enums\TypeIntentionChatbot;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('calls FastAPI plant diagnostic service and persists result with confidence check', function (): void {
    Storage::fake('local');
    Http::preventStrayRequests();

    Http::fake([
        '*/api/v1/diagnostic-plante' => Http::response([
            'maladie_detectee' => 'Mildiou de la tomate',
            'indice_confiance' => 0.91,
            'recommandations' => 'Retirer les feuilles atteintes et aérer la parcelle.',
        ], 200),
    ]);

    $farmer = User::factory()->agriculteur()->create();

    $response = $this->actingAs($farmer, 'api')
        ->post('/api/v1/agriculteur/ai/diagnostic-plante', [
            'photo' => UploadedFile::fake()->image('feuille.jpg'),
            'nom_culture' => 'Tomate',
            'message_agriculteur' => 'Taches brunes sur les feuilles',
        ]);

    $response->assertCreated()
        ->assertJsonPath('diagnostic.statut', StatutServiceIA::Termine->value)
        ->assertJsonPath('diagnostic.maladie_detectee', 'Mildiou de la tomate')
        ->assertJsonPath('diagnostic.est_fiable', true);
});

it('degrades gracefully when FastAPI AI service is unavailable', function (): void {
    Storage::fake('local');
    Http::preventStrayRequests();

    Http::fake([
        '*' => Http::failedConnection(),
    ]);

    $farmer = User::factory()->agriculteur()->create();
    $client = User::factory()->client()->create();

    $this->actingAs($farmer, 'api')
        ->post('/api/v1/agriculteur/ai/diagnostic-plante', [
            'photo' => UploadedFile::fake()->image('feuille.png'),
            'nom_culture' => 'Olivier',
        ])
        ->assertCreated()
        ->assertJsonPath('diagnostic.statut', StatutServiceIA::Indisponible->value)
        ->assertJsonPath('diagnostic.est_fiable', false);

    $this->actingAs($client, 'api')
        ->postJson('/api/v1/ai/chatbot', [
            'question' => 'Quels paniers saisonniers sont disponibles ?',
        ])
        ->assertCreated()
        ->assertJsonPath('echange.statut', StatutServiceIA::Indisponible->value)
        ->assertJsonPath('echange.intention_detectee', TypeIntentionChatbot::PaniersSaisonniers->value);
});

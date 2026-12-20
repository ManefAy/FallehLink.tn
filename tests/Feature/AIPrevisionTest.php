<?php

use App\Enums\ModeRecuperation;
use App\Models\ArticleVendable;
use App\Models\ProfilAgriculteur;
use App\Models\Recolte;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

function fermeAvecVente(): array
{
    $farmer = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id, 'gouvernorat' => 'Sfax']);
    $article = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmer->id,
        'nom' => 'Tomates',
        'unite' => 'kg',
        'stock_disponible' => 20,
    ]);
    Recolte::factory()->create([
        'produit_id' => $article->id,
        'date_peremption' => now()->subDay()->toDateString(),
        'quantite_restante' => 4,
    ]);

    $client = User::factory()->client()->create();
    test()->actingAs($client, 'api')->postJson('/api/v1/panier/articles', ['article_vendable_id' => $article->id, 'quantite' => 5]);
    test()->actingAs($client, 'api')->postJson('/api/v1/commandes', ['mode_recuperation' => ModeRecuperation::Retrait->value]);

    return [$farmer, $article, $client];
}

it('sends sales history to the FastAPI forecast and returns its alerts', function (): void {
    Http::preventStrayRequests();
    Http::fake([
        '*/api/v1/prevision-demande' => Http::response([
            'horizon_jours' => 7,
            'methode' => 'holt-amorti-saisonnalite-hebdo',
            'produits' => [['produit_id' => 1, 'demande_prevue' => 30, 'alertes' => [['type' => 'STOCK_FAIBLE']]]],
            'nombre_alertes' => 1,
        ]),
    ]);

    [$farmer, $article] = fermeAvecVente();

    $this->actingAs($farmer, 'api')
        ->getJson('/api/v1/agriculteur/ai/previsions')
        ->assertOk()
        ->assertJsonPath('source', 'service_ia')
        ->assertJsonPath('nombre_alertes', 1);

    Http::assertSent(function (Request $request) use ($article): bool {
        $produit = $request['produits'][0];

        return $produit['id'] === $article->id
            && $produit['ventes'][0]['quantite'] == 5
            && $produit['recoltes'][0]['quantite_restante'] == 4;
    });
});

it('falls back to a local estimate with unsold alerts when FastAPI is down', function (): void {
    Http::preventStrayRequests();
    Http::fake(['*' => Http::failedConnection()]);

    [$farmer] = fermeAvecVente();

    $this->actingAs($farmer, 'api')
        ->getJson('/api/v1/agriculteur/ai/previsions')
        ->assertOk()
        ->assertJsonPath('statut', 'INDISPONIBLE')
        ->assertJsonPath('source', 'estimation_locale')
        ->assertJsonPath('produits.0.alertes.0.type', 'INVENDU');
});

it('gives the shopping assistant the live catalogue as context', function (): void {
    Http::preventStrayRequests();
    Http::fake([
        '*/api/v1/chatbot' => Http::response([
            'intention_detectee' => 'PRODUITS_DISPONIBLES',
            'reponse_ia' => 'Tomates disponibles',
        ]),
    ]);

    [, , $client] = fermeAvecVente();

    $this->actingAs($client, 'api')
        ->postJson('/api/v1/ai/chatbot', ['question' => 'Quels produits à Sfax ?'])
        ->assertCreated()
        ->assertJsonPath('echange.statut', 'TERMINE');

    Http::assertSent(fn (Request $request): bool => $request['contexte']['produits'][0]['nom'] === 'Tomates'
        && $request['contexte']['meilleures_ventes'][0]['nom'] === 'Tomates'
        && $request['contexte']['agriculteurs'][0]['gouvernorat'] === 'Sfax');
});

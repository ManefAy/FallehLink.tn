<?php

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use App\Enums\StatutPaiement;
use App\Models\ArticleVendable;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

/**
 * @return array{client: User, farmer: User, article: ArticleVendable, commandeId: int}
 */
function passerCommandeRetrait(float $prix = 2.345, float $quantite = 3): array
{
    $client = User::factory()->client()->create();
    $farmer = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id]);

    $article = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmer->id,
        'prix_unitaire' => $prix,
        'stock_disponible' => 10,
    ]);

    test()->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', ['article_vendable_id' => $article->id, 'quantite' => $quantite])
        ->assertOk();

    $commandeId = test()->actingAs($client, 'api')
        ->postJson('/api/v1/commandes', ['mode_recuperation' => ModeRecuperation::Retrait->value])
        ->assertCreated()
        ->json('commande.id');

    return compact('client', 'farmer', 'article', 'commandeId');
}

it('keeps amounts in millimes with three decimals', function (): void {
    ['client' => $client, 'commandeId' => $commandeId] = passerCommandeRetrait(2.345, 3);

    $this->actingAs($client, 'api')
        ->getJson("/api/v1/commandes/{$commandeId}")
        ->assertOk()
        ->assertJsonPath('data.sous_total_produits', 7.035)
        ->assertJsonPath('data.montant_commission', 0.422)
        ->assertJsonPath('data.montant_net_agriculteur', 6.613)
        ->assertJsonPath('data.lignes.0.prix_unitaire_fige', 2.345);
});

it('lets a client cancel a pending order and restores the stock', function (): void {
    ['client' => $client, 'article' => $article, 'commandeId' => $commandeId] = passerCommandeRetrait();

    expect((float) $article->fresh()->stock_disponible)->toBe(7.0);

    $this->actingAs($client, 'api')
        ->postJson("/api/v1/commandes/{$commandeId}/annuler")
        ->assertOk()
        ->assertJsonPath('commande.statut', StatutCommande::Annulee->value);

    expect((float) $article->fresh()->stock_disponible)->toBe(10.0);

    $this->actingAs($client, 'api')
        ->postJson("/api/v1/commandes/{$commandeId}/paiement/simuler")
        ->assertUnprocessable();
});

it('refuses client cancellation once the farmer confirmed the order', function (): void {
    ['client' => $client, 'farmer' => $farmer, 'commandeId' => $commandeId] = passerCommandeRetrait();

    $this->actingAs($farmer, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => 'CONFIRMEE'])
        ->assertOk()
        ->assertJsonPath('commande.statuts_suivants', ['EN_PREPARATION', 'ANNULEE']);

    $this->actingAs($client, 'api')
        ->postJson("/api/v1/commandes/{$commandeId}/annuler")
        ->assertUnprocessable();
});

it('forbids another client from cancelling the order', function (): void {
    ['commandeId' => $commandeId] = passerCommandeRetrait();

    $this->actingAs(User::factory()->client()->create(), 'api')
        ->postJson("/api/v1/commandes/{$commandeId}/annuler")
        ->assertForbidden();
});

it('refunds a paid order when the farmer refuses it', function (): void {
    ['client' => $client, 'farmer' => $farmer, 'commandeId' => $commandeId] = passerCommandeRetrait();

    $this->actingAs($client, 'api')
        ->postJson("/api/v1/commandes/{$commandeId}/paiement/simuler")
        ->assertOk();

    $this->actingAs($farmer, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => 'ANNULEE'])
        ->assertOk()
        ->assertJsonPath('commande.paiement.statut', StatutPaiement::Rembourse->value);
});

it('skips the delivery step for a pickup order', function (): void {
    ['farmer' => $farmer, 'commandeId' => $commandeId] = passerCommandeRetrait();

    foreach (['CONFIRMEE', 'EN_PREPARATION'] as $statut) {
        $this->actingAs($farmer, 'api')
            ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => $statut])
            ->assertOk();
    }

    $this->actingAs($farmer, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => 'EN_LIVRAISON'])
        ->assertUnprocessable();

    $this->actingAs($farmer, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => 'LIVREE'])
        ->assertOk()
        ->assertJsonPath('commande.statuts_suivants', []);
});

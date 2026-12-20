<?php

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use App\Enums\StatutLivraison;
use App\Enums\StatutPaiement;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('enforces single-farmer cart, decrements stock atomically, freezes price, and calculates commission', function (): void {
    $client = User::factory()->client()->create(['adresse_par_defaut' => 'Route El Ain, Sfax']);
    $otherClient = User::factory()->client()->create();

    $farmerA = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmerA->id]);

    $farmerB = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmerB->id]);

    $categorie = Categorie::factory()->create();

    $articleA = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmerA->id,
        'categorie_id' => $categorie->id,
        'prix_unitaire' => 40.00,
        'stock_disponible' => 10,
    ]);

    $articleB = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmerB->id,
        'categorie_id' => $categorie->id,
        'prix_unitaire' => 15.00,
        'stock_disponible' => 10,
    ]);

    $zone = ZoneLivraison::factory()->create([
        'nom_zone' => 'Grand Sfax',
        'gouvernorat' => 'Sfax',
        'frais_client' => 5.00,
        'cout_estime' => 4.00,
        'delai_estime_jours' => 1,
        'est_active' => true,
    ]);

    // Add article from farmer A
    $this->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', [
            'article_vendable_id' => $articleA->id,
            'quantite' => 1,
        ])
        ->assertOk()
        ->assertJsonPath('panier.agriculteur_id', $farmerA->id);

    // Reject adding article from farmer B while farmer A is in cart
    $this->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', [
            'article_vendable_id' => $articleB->id,
            'quantite' => 1,
        ])
        ->assertUnprocessable();

    // Reject exceeding stock
    $this->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', [
            'article_vendable_id' => $articleA->id,
            'quantite' => 20,
        ])
        ->assertUnprocessable();

    // Checkout order
    $orderResp = $this->actingAs($client, 'api')
        ->postJson('/api/v1/commandes', [
            'mode_recuperation' => ModeRecuperation::Livraison->value,
            'zone_livraison_id' => $zone->id,
        ])
        ->assertCreated();

    $orderId = $orderResp->json('commande.id');

    $orderResp
        ->assertJsonPath('commande.sous_total_produits', 40)
        ->assertJsonPath('commande.montant_commission', 2.4)
        ->assertJsonPath('commande.montant_net_agriculteur', 37.6)
        ->assertJsonPath('commande.frais_livraison', 5)
        ->assertJsonPath('commande.cout_livraison', 4)
        ->assertJsonPath('commande.montant_total', 45)
        ->assertJsonPath('commande.contribution_plateforme', 3.4)
        ->assertJsonPath('commande.livraison.statut', StatutLivraison::Planifiee->value);

    // Stock decremented and cart cleared
    expect((float) $articleA->fresh()->stock_disponible)->toBe(9.0);
    $this->actingAs($client, 'api')
        ->getJson('/api/v1/panier')
        ->assertOk()
        ->assertJsonPath('data.agriculteur_id', null);

    // Farmer changes product price, historical order line keeps frozen price
    $articleA->update(['prix_unitaire' => 99.00]);
    $this->actingAs($client, 'api')
        ->getJson("/api/v1/commandes/{$orderId}")
        ->assertOk()
        ->assertJsonPath('data.lignes.0.prix_unitaire_fige', 40);

    // Other client cannot view this order
    $this->actingAs($otherClient, 'api')
        ->getJson("/api/v1/commandes/{$orderId}")
        ->assertForbidden();

    // Simulate payment confirms order
    $this->actingAs($client, 'api')
        ->postJson("/api/v1/commandes/{$orderId}/paiement/simuler", ['reussite' => true])
        ->assertOk()
        ->assertJsonPath('paiement.statut', StatutPaiement::SimuleValide->value);

    expect($orderResp->json('commande.id'))->toBe($orderId);

    // Farmer must follow the status flow: it cannot jump straight to LIVREE
    $this->actingAs($farmerA, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$orderId}/statut", [
            'statut' => StatutCommande::Livree->value,
        ])
        ->assertUnprocessable();

    foreach ([StatutCommande::EnPreparation, StatutCommande::EnLivraison] as $etape) {
        $this->actingAs($farmerA, 'api')
            ->patchJson("/api/v1/agriculteur/commandes/{$orderId}/statut", ['statut' => $etape->value])
            ->assertOk()
            ->assertJsonPath('commande.statut', $etape->value);
    }

    $this->actingAs($farmerA, 'api')
        ->patchJson("/api/v1/agriculteur/commandes/{$orderId}/statut", [
            'statut' => StatutCommande::Livree->value,
        ])
        ->assertOk()
        ->assertJsonPath('commande.statut', StatutCommande::Livree->value)
        ->assertJsonPath('commande.livraison.statut', StatutLivraison::Livree->value);
});

it('restores stock when an order is cancelled', function (): void {
    $client = User::factory()->client()->create();
    $farmer = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id]);
    $article = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmer->id,
        'prix_unitaire' => 10,
        'stock_disponible' => 10,
    ]);

    $this->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', [
            'article_vendable_id' => $article->id,
            'quantite' => 4,
        ])->assertOk();

    $order = $this->actingAs($client, 'api')
        ->postJson('/api/v1/commandes', [
            'mode_recuperation' => ModeRecuperation::Retrait->value,
        ])->assertCreated();

    expect((float) $article->fresh()->stock_disponible)->toBe(6.0);

    $this->actingAs($farmer, 'api')
        ->patchJson('/api/v1/agriculteur/commandes/'.$order->json('commande.id').'/statut', [
            'statut' => StatutCommande::Annulee->value,
        ])->assertOk();

    expect((float) $article->fresh()->stock_disponible)->toBe(10.0);
});

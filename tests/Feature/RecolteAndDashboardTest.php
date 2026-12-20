<?php

use App\Enums\ModeRecuperation;
use App\Models\ArticleVendable;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('records harvests, declares unsold quantities, and computes farmer and admin dashboards', function (): void {
    $admin = User::factory()->administrateur()->create();
    $client = User::factory()->client()->create();
    $farmer = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmer->id]);

    $produit = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmer->id,
        'prix_unitaire' => 20,
        'stock_disponible' => 4,
    ]);

    // Record harvest
    $recolteResp = $this->actingAs($farmer, 'api')
        ->postJson('/api/v1/agriculteur/recoltes', [
            'produit_id' => $produit->id,
            'date_recolte' => now()->toDateString(),
            'quantite_recoltee' => 50,
            'unite' => 'kg',
        ])
        ->assertCreated();

    $recolteId = $recolteResp->json('recolte.id');

    // Declare unsold quantity
    $this->actingAs($farmer, 'api')
        ->postJson("/api/v1/agriculteur/recoltes/{$recolteId}/invendu", [
            'quantite' => 5,
        ])
        ->assertOk()
        ->assertJsonPath('recolte.quantite_restante', 45)
        ->assertJsonPath('recolte.quantite_invendue', 5);

    // Place a pickup order of 2 units (40 TND)
    $this->actingAs($client, 'api')
        ->postJson('/api/v1/panier/articles', [
            'article_vendable_id' => $produit->id,
            'quantite' => 2,
        ])->assertOk();

    $commandeId = $this->actingAs($client, 'api')
        ->postJson('/api/v1/commandes', [
            'mode_recuperation' => ModeRecuperation::Retrait->value,
        ])->assertCreated()->json('commande.id');

    // Before delivery, the sale is only "en cours" and no commission is earned yet
    $this->actingAs($farmer, 'api')
        ->getJson('/api/v1/agriculteur/dashboard')
        ->assertOk()
        ->assertJsonPath('indicateurs.chiffre_affaires_en_cours', 40)
        ->assertJsonPath('indicateurs.total_commissions', 0);

    // Pickup order: EN_ATTENTE -> CONFIRMEE -> EN_PREPARATION -> LIVREE
    foreach (['CONFIRMEE', 'EN_PREPARATION', 'LIVREE'] as $statut) {
        $this->actingAs($farmer, 'api')
            ->patchJson("/api/v1/agriculteur/commandes/{$commandeId}/statut", ['statut' => $statut])
            ->assertOk();
    }

    // Farmer dashboard
    $this->actingAs($farmer, 'api')
        ->getJson('/api/v1/agriculteur/dashboard')
        ->assertOk()
        ->assertJsonPath('indicateurs.nombre_commandes', 1)
        ->assertJsonPath('indicateurs.chiffre_affaires_brut', 40)
        ->assertJsonPath('indicateurs.total_commissions', 2.4)
        ->assertJsonPath('indicateurs.revenu_net_agriculteur', 37.6)
        ->assertJsonPath('indicateurs.quantite_invendue_totale', 5)
        ->assertJsonCount(1, 'articles_stock_faible');

    // Admin dashboard
    $this->actingAs($admin, 'api')
        ->getJson('/api/v1/admin/dashboard')
        ->assertOk()
        ->assertJsonPath('utilisateurs.agriculteurs_verifies', 1)
        ->assertJsonPath('finances.total_commissions_tnd', 2.4);
});

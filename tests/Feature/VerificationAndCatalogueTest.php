<?php

use App\Enums\StatutVerification;
use App\Enums\TypeArticle;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\DocumentVerification;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('blocks unverified agriculteur from publishing articles and unlocks after admin verification', function (): void {
    Storage::fake('local');

    $admin = User::factory()->administrateur()->create();
    $client = User::factory()->client()->create();
    $agriculteur = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->create([
        'agriculteur_id' => $agriculteur->id,
        'gouvernorat' => 'Sfax',
    ]);
    $categorie = Categorie::factory()->create(['nom' => 'Huile']);

    // Unverified farmer cannot publish
    $this->actingAs($agriculteur, 'api')
        ->postJson('/api/v1/agriculteur/articles', [
            'type' => TypeArticle::Produit->value,
            'categorie_id' => $categorie->id,
            'nom' => 'Huile d\'olive',
            'prix_unitaire' => 25,
            'unite' => 'litre',
            'stock_disponible' => 20,
            'origine_region' => 'Sfax',
        ])
        ->assertForbidden();

    // Farmer submits verification document
    $docResponse = $this->actingAs($agriculteur, 'api')
        ->post('/api/v1/agriculteur/documents', [
            'type_document' => 'CIN',
            'fichier' => UploadedFile::fake()->create('cin.pdf', 200, 'application/pdf'),
        ])
        ->assertCreated();

    $docId = $docResponse->json('document.id');
    $doc = DocumentVerification::query()->findOrFail($docId);
    expect($doc->chemin_fichier)->not->toBeNull();
    Storage::disk('local')->assertExists($doc->chemin_fichier);

    // Client cannot access admin verification file endpoint
    $this->actingAs($client, 'api')
        ->get("/api/v1/admin/verifications/{$docId}/fichier")
        ->assertForbidden();

    // Admin downloads and approves document
    $this->actingAs($admin, 'api')
        ->get("/api/v1/admin/verifications/{$docId}/fichier")
        ->assertOk();

    $this->actingAs($admin, 'api')
        ->patchJson("/api/v1/admin/verifications/{$docId}", [
            'statut' => StatutVerification::Verifie->value,
        ])
        ->assertOk()
        ->assertJsonPath('document.statut', StatutVerification::Verifie->value);

    // Verified farmer can now publish
    $this->actingAs($agriculteur->fresh('profilAgriculteur'), 'api')
        ->postJson('/api/v1/agriculteur/articles', [
            'type' => TypeArticle::Produit->value,
            'categorie_id' => $categorie->id,
            'nom' => 'Huile d\'olive Chemlali',
            'prix_unitaire' => 25,
            'unite' => 'litre',
            'stock_disponible' => 20,
            'origine_region' => 'Sfax',
        ])
        ->assertCreated()
        ->assertJsonPath('article.nom', 'Huile d\'olive Chemlali');
});

it('prevents creating a seasonal basket with another farmer product and filters catalog by region', function (): void {
    $farmerA = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmerA->id, 'gouvernorat' => 'Sfax']);

    $farmerB = User::factory()->agriculteur()->create();
    ProfilAgriculteur::factory()->verifie()->create(['agriculteur_id' => $farmerB->id, 'gouvernorat' => 'Nabeul']);

    $cat = Categorie::factory()->create();

    $prodA = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmerA->id,
        'categorie_id' => $cat->id,
        'nom' => 'Tomates Sfax',
        'origine_region' => 'Sfax',
    ]);

    $prodB = ArticleVendable::factory()->create([
        'agriculteur_id' => $farmerB->id,
        'categorie_id' => $cat->id,
        'nom' => 'Oranges Nabeul',
        'origine_region' => 'Nabeul',
    ]);

    // Rejects mixing farmer B's product into farmer A's seasonal basket
    $this->actingAs($farmerA, 'api')
        ->postJson('/api/v1/agriculteur/articles', [
            'type' => TypeArticle::PanierSaisonnier->value,
            'nom' => 'Panier mixte interdit',
            'prix_unitaire' => 30,
            'unite' => 'panier',
            'stock_disponible' => 10,
            'saison' => 'Automne',
            'date_debut_disponibilite' => now()->toDateString(),
            'date_fin_disponibilite' => now()->addDays(15)->toDateString(),
            'produits_inclus' => [
                ['produit_id' => $prodA->id, 'quantite_incluse' => 2],
                ['produit_id' => $prodB->id, 'quantite_incluse' => 2],
            ],
        ])
        ->assertUnprocessable();

    // Valid seasonal basket with only farmer A's product
    $this->actingAs($farmerA, 'api')
        ->postJson('/api/v1/agriculteur/articles', [
            'type' => TypeArticle::PanierSaisonnier->value,
            'nom' => 'Panier Sfax',
            'prix_unitaire' => 30,
            'unite' => 'panier',
            'stock_disponible' => 10,
            'saison' => 'Automne',
            'date_debut_disponibilite' => now()->toDateString(),
            'date_fin_disponibilite' => now()->addDays(15)->toDateString(),
            'produits_inclus' => [
                ['produit_id' => $prodA->id, 'quantite_incluse' => 3],
            ],
        ])
        ->assertCreated();

    // Public catalog filtered by Sfax excludes Nabeul products
    $catalog = $this->getJson('/api/v1/articles?gouvernorat=Sfax')->assertOk();
    $names = collect($catalog->json('data'))->pluck('nom')->all();

    expect($names)->toContain('Tomates Sfax', 'Panier Sfax')
        ->not->toContain('Oranges Nabeul');
});

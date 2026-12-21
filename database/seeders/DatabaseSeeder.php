<?php

namespace Database\Seeders;

use App\Enums\StatutVerification;
use App\Enums\TypeArticle;
use App\Enums\UserRole;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\ProfilAgriculteur;
use App\Models\Recolte;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database with fictional Tunisian demo data.
     */
    public function run(): void
    {
        $password = Hash::make('password123');

        // Administrateur
        User::query()->firstOrCreate(
            ['email' => 'admin@fellahlink.tn'],
            [
                'name' => 'Admin FellahLink',
                'nom' => 'FellahLink',
                'prenom' => 'Admin',
                'password' => $password,
                'telephone' => '+216 74 000 001',
                'gouvernorat' => 'Sfax',
                'role' => UserRole::Administrateur,
                'actif' => true,
                'date_inscription' => now(),
            ]
        );

        // Client de démonstration
        User::query()->firstOrCreate(
            ['email' => 'client@fellahlink.tn'],
            [
                'name' => 'Salma Ben Ali',
                'nom' => 'Ben Ali',
                'prenom' => 'Salma',
                'password' => $password,
                'telephone' => '+216 22 100 200',
                'gouvernorat' => 'Sfax',
                'role' => UserRole::Client,
                'actif' => true,
                'adresse_par_defaut' => 'Route de Gremda Km 4, Sfax',
                'date_inscription' => now(),
            ]
        );

        // Agriculteur vérifié 1 (Sfax - Huile d'olive & Légumes)
        $agriSfax = User::query()->firstOrCreate(
            ['email' => 'agriculteur.sfax@fellahlink.tn'],
            [
                'name' => 'Hedi Trabelsi',
                'nom' => 'Trabelsi',
                'prenom' => 'Hedi',
                'password' => $password,
                'telephone' => '+216 98 300 400',
                'gouvernorat' => 'Sfax',
                'role' => UserRole::Agriculteur,
                'actif' => true,
                'date_inscription' => now(),
            ]
        );

        ProfilAgriculteur::query()->firstOrCreate(
            ['agriculteur_id' => $agriSfax->id],
            [
                'nom_exploitation' => 'Domaine El Zeitouna',
                'gouvernorat' => 'Sfax',
                'delegation' => 'Agareb',
                'adresse_exploitation' => 'Route d\'Agareb Km 12, Sfax',
                'description' => 'Exploitation familiale d\'huile d\'olive vierge extra et de légumes de saison.',
                'statut_verification' => StatutVerification::Verifie,
                'badge_verifie' => true,
                'date_verification' => now(),
            ]
        );

        // Agriculteur vérifié 2 (Nabeul - Agrumes)
        $agriNabeul = User::query()->firstOrCreate(
            ['email' => 'agriculteur.nabeul@fellahlink.tn'],
            [
                'name' => 'Amira Khelifi',
                'nom' => 'Khelifi',
                'prenom' => 'Amira',
                'password' => $password,
                'telephone' => '+216 97 500 600',
                'gouvernorat' => 'Nabeul',
                'role' => UserRole::Agriculteur,
                'actif' => true,
                'date_inscription' => now(),
            ]
        );

        ProfilAgriculteur::query()->firstOrCreate(
            ['agriculteur_id' => $agriNabeul->id],
            [
                'nom_exploitation' => 'Verger Cap Bon',
                'gouvernorat' => 'Nabeul',
                'delegation' => 'Menzel Bouzelfa',
                'adresse_exploitation' => 'Route de Grombalia, Menzel Bouzelfa',
                'description' => 'Productrice d\'oranges Maltaises, citrons et mandarines du Cap Bon.',
                'statut_verification' => StatutVerification::Verifie,
                'badge_verifie' => true,
                'date_verification' => now(),
            ]
        );

        // Agriculteur en attente de vérification
        $agriAttente = User::query()->firstOrCreate(
            ['email' => 'agriculteur.attente@fellahlink.tn'],
            [
                'name' => 'Karim Gharbi',
                'nom' => 'Gharbi',
                'prenom' => 'Karim',
                'password' => $password,
                'telephone' => '+216 55 700 800',
                'gouvernorat' => 'Kairouan',
                'role' => UserRole::Agriculteur,
                'actif' => true,
                'date_inscription' => now(),
            ]
        );

        ProfilAgriculteur::query()->firstOrCreate(
            ['agriculteur_id' => $agriAttente->id],
            [
                'nom_exploitation' => 'Ferme El Baraka',
                'gouvernorat' => 'Kairouan',
                'delegation' => 'Sbikha',
                'adresse_exploitation' => 'Zone Agricole Sbikha',
                'description' => 'Culture maraîchère et piments.',
                'statut_verification' => StatutVerification::EnAttente,
                'badge_verifie' => false,
            ]
        );

        // Catégories
        $catHuile = Categorie::query()->firstOrCreate(['nom' => 'Huile d\'olive'], ['description' => 'Huiles d\'olive vierges et extra']);
        $catLegumes = Categorie::query()->firstOrCreate(['nom' => 'Légumes'], ['description' => 'Légumes frais de saison']);
        $catFruits = Categorie::query()->firstOrCreate(['nom' => 'Fruits & Agrumes'], ['description' => 'Fruits et agrumes locaux']);

        // Zones de livraison
        ZoneLivraison::query()->firstOrCreate(
            ['nom_zone' => 'Grand Sfax', 'gouvernorat' => 'Sfax'],
            ['frais_client' => 5.00, 'cout_estime' => 4.00, 'delai_estime_jours' => 1, 'est_active' => true]
        );
        ZoneLivraison::query()->firstOrCreate(
            ['nom_zone' => 'Grand Tunis', 'gouvernorat' => 'Tunis'],
            ['frais_client' => 7.00, 'cout_estime' => 5.50, 'delai_estime_jours' => 2, 'est_active' => true]
        );
        ZoneLivraison::query()->firstOrCreate(
            ['nom_zone' => 'Cap Bon — Nabeul', 'gouvernorat' => 'Nabeul'],
            ['frais_client' => 5.00, 'cout_estime' => 4.00, 'delai_estime_jours' => 1, 'est_active' => true]
        );

        // Produits et récoltes pour Sfax
        $huile = ArticleVendable::query()->firstOrCreate(
            ['agriculteur_id' => $agriSfax->id, 'nom' => 'Huile d\'olive extra vierge Chemlali (1L)'],
            [
                'categorie_id' => $catHuile->id,
                'type' => TypeArticle::Produit,
                'description' => 'Première pression à froid, récolte d\'automne à Agareb.',
                'prix_unitaire' => 22.00,
                'unite' => 'litre',
                'stock_disponible' => 120,
                'est_actif' => true,
                'date_publication' => now(),
                'origine_region' => 'Sfax',
                'est_perissable' => false,
            ]
        );

        $tomates = ArticleVendable::query()->firstOrCreate(
            ['agriculteur_id' => $agriSfax->id, 'nom' => 'Tomates de plein champ'],
            [
                'categorie_id' => $catLegumes->id,
                'type' => TypeArticle::Produit,
                'description' => 'Tomates fraîches cueillies le matin.',
                'prix_unitaire' => 3.50,
                'unite' => 'kg',
                'stock_disponible' => 80,
                'est_actif' => true,
                'date_publication' => now(),
                'origine_region' => 'Sfax',
                'est_perissable' => true,
            ]
        );

        Recolte::query()->firstOrCreate(
            ['produit_id' => $tomates->id, 'date_recolte' => now()->toDateString()],
            [
                'date_peremption' => now()->addDays(5)->toDateString(),
                'quantite_recoltee' => 100,
                'quantite_restante' => 80,
                'quantite_invendue' => 0,
                'unite' => 'kg',
                'notes' => 'Lot du matin',
            ]
        );

        $panierSfax = ArticleVendable::query()->firstOrCreate(
            ['agriculteur_id' => $agriSfax->id, 'nom' => 'Panier Terroir Sfaxien'],
            [
                'categorie_id' => null,
                'type' => TypeArticle::PanierSaisonnier,
                'description' => '1L d\'huile d\'olive Chemlali + 3kg de tomates fraîches.',
                'prix_unitaire' => 40.00,
                'unite' => 'panier',
                'stock_disponible' => 25,
                'est_actif' => true,
                'date_publication' => now(),
                'saison' => 'Automne',
                'date_debut_disponibilite' => now()->toDateString(),
                'date_fin_disponibilite' => now()->addDays(45)->toDateString(),
            ]
        );

        $panierSfax->produitsInclus()->syncWithoutDetaching([
            $huile->id => ['quantite_incluse' => 1],
            $tomates->id => ['quantite_incluse' => 3],
        ]);

        // Produits pour Nabeul
        ArticleVendable::query()->firstOrCreate(
            ['agriculteur_id' => $agriNabeul->id, 'nom' => 'Oranges Maltaises du Cap Bon'],
            [
                'categorie_id' => $catFruits->id,
                'type' => TypeArticle::Produit,
                'description' => 'Oranges juteuses cueillies à maturité.',
                'prix_unitaire' => 4.20,
                'unite' => 'kg',
                'stock_disponible' => 150,
                'est_actif' => true,
                'date_publication' => now(),
                'origine_region' => 'Nabeul',
                'est_perissable' => true,
            ]
        );

        $this->call(HistoriqueVentesSeeder::class);
    }
}

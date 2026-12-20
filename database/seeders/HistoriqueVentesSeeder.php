<?php

namespace Database\Seeders;

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use App\Enums\StatutLivraison;
use App\Enums\StatutPaiement;
use App\Enums\TypeArticle;
use App\Models\ArticleVendable;
use App\Models\Commande;
use App\Models\LigneCommande;
use App\Models\Livraison;
use App\Models\Paiement;
use App\Models\Recolte;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Database\Seeder;

/**
 * Eight weeks of fictional past orders so the dashboards, commissions and the AI
 * demand forecast have real history to work with during the demo.
 */
class HistoriqueVentesSeeder extends Seeder
{
    public function run(): void
    {
        if (Commande::query()->where('numero_commande', 'like', 'FL-HIST-%')->exists()) {
            return;
        }

        mt_srand(2026);

        $clients = User::query()->where('email', 'client@fellahlink.tn')->get();
        $zones = ZoneLivraison::query()->get()->keyBy('gouvernorat');
        $articles = ArticleVendable::query()
            ->where('type', TypeArticle::Produit->value)
            ->with('agriculteur.profilAgriculteur')
            ->whereHas('agriculteur.profilAgriculteur', fn ($q) => $q->where('badge_verifie', true))
            ->get();

        if ($clients->isEmpty() || $articles->isEmpty()) {
            return;
        }

        /** Average daily quantity sold, per unit type. */
        $demandeMoyenne = fn (ArticleVendable $article): float => match ($article->unite) {
            'kg' => 6.0,
            'litre' => 2.0,
            default => 1.5,
        };

        $numero = 1;

        for ($joursAvant = 56; $joursAvant >= 1; $joursAvant--) {
            $jour = now()->subDays($joursAvant)->setTime(mt_rand(8, 19), mt_rand(0, 59));
            $facteurWeekEnd = in_array($jour->dayOfWeekIso, [5, 6, 7], true) ? 1.4 : 0.85;
            $tendance = 1 + (56 - $joursAvant) / 120;

            foreach ($articles->groupBy('agriculteur_id') as $articlesFerme) {
                if (mt_rand(1, 100) > 75) {
                    continue;
                }

                $ferme = $articlesFerme->first()->agriculteur;
                $zone = $zones->get($ferme->profilAgriculteur?->gouvernorat);
                $livraison = $zone !== null && mt_rand(0, 1) === 1;

                $commande = Commande::query()->create([
                    'numero_commande' => sprintf('FL-HIST-%04d', $numero++),
                    'client_id' => $clients->random()->id,
                    'agriculteur_id' => $ferme->id,
                    'zone_livraison_id' => $livraison ? $zone->id : null,
                    'date_commande' => $jour,
                    'statut' => $joursAvant <= 2 ? StatutCommande::Confirmee : StatutCommande::Livree,
                    'mode_recuperation' => $livraison ? ModeRecuperation::Livraison : ModeRecuperation::Retrait,
                    'taux_commission' => (float) config('fellahlink.commission_rate', 0.06),
                    'frais_livraison' => $livraison ? (float) $zone->frais_client : 0,
                    'cout_livraison' => $livraison ? (float) $zone->cout_estime : 0,
                ]);

                $lignes = $articlesFerme->map(function (ArticleVendable $article) use ($commande, $demandeMoyenne, $facteurWeekEnd, $tendance): LigneCommande {
                    $quantite = max(1, round($demandeMoyenne($article) * $facteurWeekEnd * $tendance * mt_rand(70, 130) / 100));

                    return LigneCommande::query()->create([
                        'commande_id' => $commande->id,
                        'article_vendable_id' => $article->id,
                        'quantite' => $quantite,
                        'prix_unitaire_fige' => (float) $article->prix_unitaire,
                        'sous_total_ligne' => round($quantite * (float) $article->prix_unitaire, 3),
                    ]);
                });

                $commande->setRelation('lignes', $lignes);
                $commande->calculerMontants();
                $commande->save();
                $commande->forceFill(['created_at' => $jour, 'updated_at' => $jour])->saveQuietly();

                Paiement::query()->create([
                    'commande_id' => $commande->id,
                    'montant' => $commande->montant_total,
                    'methode' => 'PAIEMENT_SIMULE',
                    'statut' => StatutPaiement::SimuleValide,
                    'est_simule' => true,
                ]);

                if ($livraison) {
                    Livraison::query()->create([
                        'commande_id' => $commande->id,
                        'zone_livraison_id' => $zone->id,
                        'adresse_livraison' => 'Adresse de démonstration',
                        'statut' => $commande->statut === StatutCommande::Livree ? StatutLivraison::Livree : StatutLivraison::Planifiee,
                        'date_prevue' => $jour->copy()->addDays($zone->delai_estime_jours)->toDateString(),
                        'date_livraison_reelle' => $commande->statut === StatutCommande::Livree ? $jour->copy()->addDay() : null,
                    ]);
                }
            }
        }

        // A lot of oranges left unsold past its best-before date, to demo the unsold alert.
        $oranges = $articles->first(fn (ArticleVendable $a): bool => str_contains($a->nom, 'Oranges'));
        if ($oranges !== null) {
            Recolte::query()->firstOrCreate(
                ['produit_id' => $oranges->id, 'date_recolte' => now()->subDays(12)->toDateString()],
                [
                    'date_peremption' => now()->subDays(2)->toDateString(),
                    'quantite_recoltee' => 60,
                    'quantite_restante' => 9,
                    'quantite_invendue' => 0,
                    'unite' => 'kg',
                    'notes' => 'Lot de démonstration (alerte invendu)',
                ]
            );
        }
    }
}

<?php

namespace App\Services;

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use App\Enums\StatutLivraison;
use App\Enums\StatutPaiement;
use App\Exceptions\DomainRuleException;
use App\Models\ArticleVendable;
use App\Models\Commande;
use App\Models\LigneCommande;
use App\Models\Livraison;
use App\Models\Paiement;
use App\Models\Panier;
use App\Models\User;
use App\Models\ZoneLivraison;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CommandeService
{
    /**
     * Create an order atomically from the client's cart.
     *
     * @param  array{mode_recuperation: ModeRecuperation, zone_livraison_id?: int|null, adresse_livraison?: string|null, methode_paiement?: string}  $payload
     */
    public function passerCommandeDepuisPanier(User $client, array $payload): Commande
    {
        $modeRecuperation = $payload['mode_recuperation'];

        return DB::transaction(function () use ($client, $payload, $modeRecuperation): Commande {
            $panier = Panier::query()
                ->with('lignes')
                ->where('client_id', $client->id)
                ->lockForUpdate()
                ->first();

            if (! $panier || $panier->lignes->isEmpty() || $panier->agriculteur_id === null) {
                throw new DomainRuleException('Votre panier est vide.');
            }

            $zone = null;
            $adresseLivraison = null;
            $fraisLivraison = 0.00;
            $coutLivraison = 0.00;

            if ($modeRecuperation === ModeRecuperation::Livraison) {
                $zoneId = $payload['zone_livraison_id'] ?? null;
                $zone = $zoneId ? ZoneLivraison::query()->active()->find($zoneId) : null;

                if (! $zone) {
                    throw new DomainRuleException('Une zone de livraison active est requise pour une livraison.');
                }

                $adresseLivraison = $payload['adresse_livraison'] ?: $client->adresse_par_defaut;

                if (! $adresseLivraison) {
                    throw new DomainRuleException('Une adresse de livraison est requise.');
                }

                $fraisLivraison = (float) $zone->frais_client;
                $coutLivraison = (float) $zone->cout_estime;
            }

            $commande = Commande::query()->create([
                'numero_commande' => 'FL-'.now()->format('Ymd').'-'.strtoupper(Str::random(6)),
                'client_id' => $client->id,
                'agriculteur_id' => $panier->agriculteur_id,
                'zone_livraison_id' => $zone?->id,
                'date_commande' => now(),
                'statut' => StatutCommande::EnAttente,
                'mode_recuperation' => $modeRecuperation,
                'taux_commission' => (float) config('fellahlink.commission_rate', 0.06),
                'frais_livraison' => $fraisLivraison,
                'cout_livraison' => $coutLivraison,
            ]);

            $lignesCreees = collect();

            foreach ($panier->lignes as $lignePanier) {
                $article = ArticleVendable::query()
                    ->with('agriculteur.profilAgriculteur')
                    ->where('id', $lignePanier->article_vendable_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if (! $article->est_actif || ! $article->agriculteur?->estVerifie()) {
                    throw new DomainRuleException("L'article {$article->nom} n'est plus disponible.");
                }

                $quantite = (float) $lignePanier->quantite;

                if (! $article->verifierStock($quantite)) {
                    throw new DomainRuleException(
                        "Stock insuffisant pour {$article->nom}. Disponible : {$article->stock_disponible}."
                    );
                }

                $article->decrementerStock($quantite);

                $prixFige = (float) $article->prix_unitaire;
                $sousTotalLigne = round($quantite * $prixFige, 3);

                $lignesCreees->push(LigneCommande::query()->create([
                    'commande_id' => $commande->id,
                    'article_vendable_id' => $article->id,
                    'quantite' => $quantite,
                    'prix_unitaire_fige' => $prixFige,
                    'sous_total_ligne' => $sousTotalLigne,
                ]));
            }

            $commande->setRelation('lignes', $lignesCreees);
            $commande->calculerMontants();
            $commande->save();

            Paiement::query()->create([
                'commande_id' => $commande->id,
                'montant' => $commande->montant_total,
                'methode' => $payload['methode_paiement'] ?? 'PAIEMENT_SIMULE',
                'statut' => StatutPaiement::EnAttente,
                'est_simule' => true,
            ]);

            if ($modeRecuperation === ModeRecuperation::Livraison && $zone !== null) {
                Livraison::query()->create([
                    'commande_id' => $commande->id,
                    'zone_livraison_id' => $zone->id,
                    'adresse_livraison' => $adresseLivraison,
                    'statut' => StatutLivraison::Planifiee,
                    'date_prevue' => now()->addDays($zone->delai_estime_jours)->toDateString(),
                ]);
            }

            $panier->vider();

            return $commande->fresh([
                'client',
                'agriculteur.profilAgriculteur',
                'zoneLivraison',
                'lignes.articleVendable',
                'paiement',
                'livraison.zoneLivraison',
            ]);
        });
    }

    public function changerStatutCommande(Commande $commande, StatutCommande $nouveauStatut): Commande
    {
        if ($commande->statut->estCloture()) {
            throw new DomainRuleException("Impossible de modifier le statut d'une commande déjà clôturée.");
        }

        if ($commande->statut === $nouveauStatut) {
            return $commande;
        }

        $avecLivraison = $commande->mode_recuperation === ModeRecuperation::Livraison;

        if (! $commande->statut->peutPasserA($nouveauStatut, $avecLivraison)) {
            $possibles = collect($commande->statut->transitionsAutorisees($avecLivraison))
                ->map(fn (StatutCommande $statut): string => $statut->value)
                ->implode(', ');

            throw new DomainRuleException(
                "Passage de {$commande->statut->value} à {$nouveauStatut->value} non autorisé. Statuts possibles : ".($possibles ?: 'aucun').'.'
            );
        }

        return DB::transaction(function () use ($commande, $nouveauStatut): Commande {
            if ($nouveauStatut === StatutCommande::Annulee) {
                $commande->loadMissing('lignes');
                foreach ($commande->lignes as $ligne) {
                    $article = ArticleVendable::query()
                        ->where('id', $ligne->article_vendable_id)
                        ->lockForUpdate()
                        ->first();
                    if ($article) {
                        $article->stock_disponible = round((float) $article->stock_disponible + (float) $ligne->quantite, 2);
                        $article->save();
                    }
                }

                $paiement = $commande->loadMissing('paiement')->paiement;
                if ($paiement && $paiement->statut === StatutPaiement::SimuleValide) {
                    $paiement->update(['statut' => StatutPaiement::Rembourse]);
                }
            }

            $commande->changerStatut($nouveauStatut);

            $livraison = $commande->livraison;
            if ($livraison) {
                if ($nouveauStatut === StatutCommande::EnLivraison) {
                    $livraison->update(['statut' => StatutLivraison::EnCours]);
                } elseif ($nouveauStatut === StatutCommande::Livree) {
                    $livraison->update([
                        'statut' => StatutLivraison::Livree,
                        'date_livraison_reelle' => now(),
                    ]);
                } elseif ($nouveauStatut === StatutCommande::Annulee) {
                    $livraison->update(['statut' => StatutLivraison::Echec]);
                }
            }

            return $commande->fresh([
                'client',
                'agriculteur.profilAgriculteur',
                'zoneLivraison',
                'lignes.articleVendable',
                'paiement',
                'livraison.zoneLivraison',
            ]);
        });
    }

    /**
     * Let a client cancel their own order while the farmer has not confirmed it yet.
     */
    public function annulerParClient(Commande $commande): Commande
    {
        if ($commande->statut !== StatutCommande::EnAttente) {
            throw new DomainRuleException('Seule une commande en attente peut être annulée par le client.');
        }

        return $this->changerStatutCommande($commande, StatutCommande::Annulee);
    }

    public function simulerPaiement(Commande $commande, bool $succeed = true): Paiement
    {
        $paiement = $commande->paiement;

        if (! $paiement) {
            throw new DomainRuleException('Aucun enregistrement de paiement trouvé pour cette commande.');
        }

        if ($commande->statut === StatutCommande::Annulee) {
            throw new DomainRuleException('Impossible de payer une commande annulée.');
        }

        if ($paiement->statut === StatutPaiement::SimuleValide) {
            throw new DomainRuleException('Le paiement simulé est déjà validé pour cette commande.');
        }

        $paiement->simulerValidation($succeed);

        if ($succeed && $commande->statut === StatutCommande::EnAttente) {
            $commande->changerStatut(StatutCommande::Confirmee);
        }

        return $paiement->fresh();
    }
}

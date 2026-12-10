<?php

namespace App\Services;

use App\Exceptions\DomainRuleException;
use App\Models\ArticleVendable;
use App\Models\LignePanier;
use App\Models\Panier;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class PanierService
{
    public function getOrCreatePanier(User $client): Panier
    {
        return Panier::query()->firstOrCreate(
            ['client_id' => $client->id],
            ['date_mise_a_jour' => now()]
        );
    }

    public function ajouterArticle(User $client, ArticleVendable $article, float $quantite): Panier
    {
        if (! $article->est_actif) {
            throw new DomainRuleException("Cet article n'est actuellement pas disponible à la vente.");
        }

        $article->loadMissing('agriculteur.profilAgriculteur');

        if (! $article->agriculteur || ! $article->agriculteur->estVerifie()) {
            throw new DomainRuleException("Impossible d'ajouter un article d'un agriculteur non vérifié.");
        }

        return DB::transaction(function () use ($client, $article, $quantite): Panier {
            $panier = Panier::query()
                ->where('client_id', $client->id)
                ->lockForUpdate()
                ->first();

            if (! $panier) {
                $panier = Panier::query()->create([
                    'client_id' => $client->id,
                    'date_mise_a_jour' => now(),
                ]);
            }

            if (! $panier->verifierUniciteAgriculteur((int) $article->agriculteur_id)) {
                throw new DomainRuleException(
                    "Votre panier contient déjà des articles d'un autre agriculteur. Une commande ne peut concerner qu'un seul agriculteur."
                );
            }

            $ligneExistante = $panier->lignes()
                ->where('article_vendable_id', $article->id)
                ->first();

            $nouvelleQuantite = $ligneExistante
                ? round((float) $ligneExistante->quantite + $quantite, 2)
                : round($quantite, 2);

            if (! $article->verifierStock($nouvelleQuantite)) {
                throw new DomainRuleException(
                    "Stock insuffisant pour {$article->nom}. Disponible : {$article->stock_disponible} {$article->unite}."
                );
            }

            if ($ligneExistante) {
                $ligneExistante->update(['quantite' => $nouvelleQuantite]);
            } else {
                $panier->lignes()->create([
                    'article_vendable_id' => $article->id,
                    'quantite' => $nouvelleQuantite,
                ]);
            }

            $panier->update([
                'agriculteur_id' => $article->agriculteur_id,
                'date_mise_a_jour' => now(),
            ]);

            return $panier->fresh(['agriculteur.profilAgriculteur', 'lignes.articleVendable']);
        });
    }

    public function mettreAJourQuantite(User $client, LignePanier $ligne, float $quantite): Panier
    {
        $panier = $this->getOrCreatePanier($client);

        if ((int) $ligne->panier_id !== (int) $panier->id) {
            throw new DomainRuleException('Cette ligne ne appartient pas à votre panier.', 403);
        }

        $ligne->loadMissing('articleVendable');

        if (! $ligne->articleVendable->verifierStock($quantite)) {
            throw new DomainRuleException(
                "Stock insuffisant pour {$ligne->articleVendable->nom}. Disponible : {$ligne->articleVendable->stock_disponible}."
            );
        }

        $ligne->update(['quantite' => round($quantite, 2)]);
        $panier->update(['date_mise_a_jour' => now()]);

        return $panier->fresh(['agriculteur.profilAgriculteur', 'lignes.articleVendable']);
    }

    public function retirerArticle(User $client, LignePanier $ligne): Panier
    {
        $panier = $this->getOrCreatePanier($client);

        if ((int) $ligne->panier_id !== (int) $panier->id) {
            throw new DomainRuleException("Cette ligne n'appartient pas à votre panier.", 403);
        }

        $ligne->delete();

        if (! $panier->lignes()->exists()) {
            $panier->update([
                'agriculteur_id' => null,
                'date_mise_a_jour' => now(),
            ]);
        } else {
            $panier->update(['date_mise_a_jour' => now()]);
        }

        return $panier->fresh(['agriculteur.profilAgriculteur', 'lignes.articleVendable']);
    }

    public function vider(User $client): Panier
    {
        $panier = $this->getOrCreatePanier($client);
        $panier->vider();

        return $panier->fresh(['agriculteur.profilAgriculteur', 'lignes.articleVendable']);
    }
}

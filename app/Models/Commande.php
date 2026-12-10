<?php

namespace App\Models;

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'numero_commande',
    'client_id',
    'agriculteur_id',
    'zone_livraison_id',
    'date_commande',
    'statut',
    'mode_recuperation',
    'sous_total_produits',
    'taux_commission',
    'montant_commission',
    'montant_net_agriculteur',
    'frais_livraison',
    'cout_livraison',
    'montant_total',
    'contribution_plateforme',
])]
class Commande extends Model
{
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_commande' => 'datetime',
            'statut' => StatutCommande::class,
            'mode_recuperation' => ModeRecuperation::class,
            'sous_total_produits' => 'decimal:2',
            'taux_commission' => 'decimal:4',
            'montant_commission' => 'decimal:2',
            'montant_net_agriculteur' => 'decimal:2',
            'frais_livraison' => 'decimal:2',
            'cout_livraison' => 'decimal:2',
            'montant_total' => 'decimal:2',
            'contribution_plateforme' => 'decimal:2',
        ];
    }

    public function calculerMontants(): void
    {
        $sousTotal = $this->lignes->sum(fn (LigneCommande $ligne): float => (float) $ligne->sous_total_ligne);
        $sousTotal = round($sousTotal, 2);

        $tauxCommission = (float) $this->taux_commission;
        $montantCommission = round($sousTotal * $tauxCommission, 2);
        $montantNetAgriculteur = round($sousTotal - $montantCommission, 2);

        $fraisLivraison = $this->mode_recuperation === ModeRecuperation::Livraison
            ? round((float) $this->frais_livraison, 2)
            : 0.00;
        $coutLivraison = $this->mode_recuperation === ModeRecuperation::Livraison
            ? round((float) $this->cout_livraison, 2)
            : 0.00;

        $montantTotal = round($sousTotal + $fraisLivraison, 2);
        $contributionPlateforme = round($montantCommission + ($fraisLivraison - $coutLivraison), 2);

        $this->sous_total_produits = $sousTotal;
        $this->montant_commission = $montantCommission;
        $this->montant_net_agriculteur = $montantNetAgriculteur;
        $this->frais_livraison = $fraisLivraison;
        $this->cout_livraison = $coutLivraison;
        $this->montant_total = $montantTotal;
        $this->contribution_plateforme = $contributionPlateforme;
    }

    public function changerStatut(StatutCommande $nouveauStatut): void
    {
        $this->statut = $nouveauStatut;
        $this->save();
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }

    public function zoneLivraison(): BelongsTo
    {
        return $this->belongsTo(ZoneLivraison::class, 'zone_livraison_id');
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(LigneCommande::class, 'commande_id');
    }

    public function paiement(): HasOne
    {
        return $this->hasOne(Paiement::class, 'commande_id');
    }

    public function livraison(): HasOne
    {
        return $this->hasOne(Livraison::class, 'commande_id');
    }
}

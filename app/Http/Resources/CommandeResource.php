<?php

namespace App\Http\Resources;

use App\Enums\ModeRecuperation;
use App\Enums\StatutCommande;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommandeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'numero_commande' => $this->numero_commande,
            'date_commande' => $this->date_commande?->toIso8601String(),
            'statut' => $this->statut?->value,
            'statuts_suivants' => $this->statut
                ? array_map(
                    fn (StatutCommande $statut): string => $statut->value,
                    $this->statut->transitionsAutorisees($this->mode_recuperation === ModeRecuperation::Livraison)
                )
                : [],
            'annulable_par_client' => $this->statut === StatutCommande::EnAttente,
            'mode_recuperation' => $this->mode_recuperation?->value,
            'sous_total_produits' => (float) $this->sous_total_produits,
            'taux_commission' => (float) $this->taux_commission,
            'montant_commission' => (float) $this->montant_commission,
            'montant_net_agriculteur' => (float) $this->montant_net_agriculteur,
            'frais_livraison' => (float) $this->frais_livraison,
            'cout_livraison' => (float) $this->cout_livraison,
            'montant_total' => (float) $this->montant_total,
            'contribution_plateforme' => (float) $this->contribution_plateforme,
            'client' => new UserResource($this->whenLoaded('client')),
            'agriculteur' => new UserResource($this->whenLoaded('agriculteur')),
            'zone_livraison' => new ZoneLivraisonResource($this->whenLoaded('zoneLivraison')),
            'lignes' => LigneCommandeResource::collection($this->whenLoaded('lignes')),
            'paiement' => new PaiementResource($this->whenLoaded('paiement')),
            'livraison' => new LivraisonResource($this->whenLoaded('livraison')),
        ];
    }
}

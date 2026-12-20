<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ArticleVendableResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type?->value,
            'nom' => $this->nom,
            'description' => $this->description,
            'prix_unitaire' => (float) $this->prix_unitaire,
            'unite' => $this->unite,
            'stock_disponible' => (float) $this->stock_disponible,
            'image_url' => $this->image_url,
            'est_actif' => $this->est_actif,
            'masque_par_admin' => (bool) $this->masque_par_admin,
            'motif_moderation' => $this->motif_moderation,
            'date_publication' => $this->date_publication?->toIso8601String(),
            'origine_region' => $this->when($this->isProduit(), $this->origine_region),
            'est_perissable' => $this->when($this->isProduit(), $this->est_perissable),
            'saison' => $this->when($this->isPanierSaisonnier(), $this->saison),
            'date_debut_disponibilite' => $this->when(
                $this->isPanierSaisonnier(),
                $this->date_debut_disponibilite?->toDateString()
            ),
            'date_fin_disponibilite' => $this->when(
                $this->isPanierSaisonnier(),
                $this->date_fin_disponibilite?->toDateString()
            ),
            'categorie' => new CategorieResource($this->whenLoaded('categorie')),
            'agriculteur' => new UserResource($this->whenLoaded('agriculteur')),
            'produits_inclus' => $this->whenLoaded('produitsInclus', function (): array {
                return $this->produitsInclus->map(fn ($produit): array => [
                    'id' => $produit->id,
                    'nom' => $produit->nom,
                    'unite' => $produit->unite,
                    'quantite_incluse' => (float) $produit->pivot->quantite_incluse,
                ])->all();
            }),
        ];
    }
}

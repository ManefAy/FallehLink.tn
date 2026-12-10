<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecolteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'produit_id' => $this->produit_id,
            'date_recolte' => $this->date_recolte?->toDateString(),
            'date_peremption' => $this->date_peremption?->toDateString(),
            'quantite_recoltee' => (float) $this->quantite_recoltee,
            'quantite_restante' => (float) $this->quantite_restante,
            'quantite_invendue' => (float) $this->quantite_invendue,
            'unite' => $this->unite,
            'notes' => $this->notes,
            'produit' => new ArticleVendableResource($this->whenLoaded('produit')),
        ];
    }
}

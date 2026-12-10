<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LivraisonResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'zone_livraison_id' => $this->zone_livraison_id,
            'adresse_livraison' => $this->adresse_livraison,
            'statut' => $this->statut?->value,
            'date_prevue' => $this->date_prevue?->toDateString(),
            'date_livraison_reelle' => $this->date_livraison_reelle?->toIso8601String(),
            'notes_livraison' => $this->notes_livraison,
            'zone_livraison' => new ZoneLivraisonResource($this->whenLoaded('zoneLivraison')),
        ];
    }
}

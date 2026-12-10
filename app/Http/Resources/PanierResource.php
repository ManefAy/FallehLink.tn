<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PanierResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $sousTotal = $this->whenLoaded('lignes', function (): float {
            return round((float) $this->lignes->sum(fn ($ligne): float => $ligne->calculerSousTotal()), 2);
        });

        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'agriculteur_id' => $this->agriculteur_id,
            'date_mise_a_jour' => $this->date_mise_a_jour?->toIso8601String(),
            'sous_total_produits' => $sousTotal,
            'agriculteur' => new UserResource($this->whenLoaded('agriculteur')),
            'lignes' => LignePanierResource::collection($this->whenLoaded('lignes')),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LigneCommandeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'article_vendable_id' => $this->article_vendable_id,
            'quantite' => (float) $this->quantite,
            'prix_unitaire_fige' => (float) $this->prix_unitaire_fige,
            'sous_total_ligne' => (float) $this->sous_total_ligne,
            'article' => new ArticleVendableResource($this->whenLoaded('articleVendable')),
        ];
    }
}

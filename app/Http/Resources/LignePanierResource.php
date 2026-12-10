<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LignePanierResource extends JsonResource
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
            'sous_total' => $this->whenLoaded('articleVendable', fn (): float => $this->calculerSousTotal()),
            'article' => new ArticleVendableResource($this->whenLoaded('articleVendable')),
        ];
    }
}

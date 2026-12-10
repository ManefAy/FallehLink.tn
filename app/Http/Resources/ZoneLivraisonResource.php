<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ZoneLivraisonResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom_zone' => $this->nom_zone,
            'gouvernorat' => $this->gouvernorat,
            'frais_client' => (float) $this->frais_client,
            'cout_estime' => (float) $this->cout_estime,
            'delai_estime_jours' => $this->delai_estime_jours,
            'est_active' => $this->est_active,
        ];
    }
}

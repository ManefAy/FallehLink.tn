<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfilAgriculteurResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agriculteur_id' => $this->agriculteur_id,
            'nom_exploitation' => $this->nom_exploitation,
            'gouvernorat' => $this->gouvernorat,
            'delegation' => $this->delegation,
            'adresse_exploitation' => $this->adresse_exploitation,
            'description' => $this->description,
            'statut_verification' => $this->statut_verification?->value,
            'badge_verifie' => $this->badge_verifie,
            'peut_publier' => $this->peutPublier(),
            'date_verification' => $this->date_verification?->toIso8601String(),
        ];
    }
}

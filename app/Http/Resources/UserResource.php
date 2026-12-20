<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'nom_complet' => trim("{$this->prenom} {$this->nom}"),
            'email' => $this->email,
            'telephone' => $this->telephone,
            'gouvernorat' => $this->gouvernorat,
            'role' => $this->role?->value,
            'actif' => $this->actif,
            'motif_suspension' => $this->when(! $this->actif, $this->motif_suspension),
            'date_suspension' => $this->date_suspension?->toIso8601String(),
            'adresse_par_defaut' => $this->when($this->isClient(), $this->adresse_par_defaut),
            'date_inscription' => $this->date_inscription?->toIso8601String(),
            'profil_agriculteur' => new ProfilAgriculteurResource($this->whenLoaded('profilAgriculteur')),
        ];
    }
}

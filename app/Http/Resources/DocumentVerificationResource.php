<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentVerificationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agriculteur_id' => $this->agriculteur_id,
            'administrateur_id' => $this->administrateur_id,
            'type_document' => $this->type_document,
            'fichier_disponible' => $this->chemin_fichier !== null,
            'statut' => $this->statut?->value,
            'motif_refus' => $this->motif_refus,
            'date_soumission' => $this->date_soumission?->toIso8601String(),
            'date_decision' => $this->date_decision?->toIso8601String(),
            'agriculteur' => new UserResource($this->whenLoaded('agriculteur')),
        ];
    }
}

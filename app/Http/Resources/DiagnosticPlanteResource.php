<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DiagnosticPlanteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agriculteur_id' => $this->agriculteur_id,
            'nom_culture' => $this->nom_culture,
            'message_agriculteur' => $this->message_agriculteur,
            'maladie_detectee' => $this->maladie_detectee,
            'indice_confiance' => $this->indice_confiance !== null ? (float) $this->indice_confiance : null,
            'est_fiable' => $this->estFiable(),
            'recommandations' => $this->recommandations,
            'statut' => $this->statut?->value,
            'date_analyse' => $this->date_analyse?->toIso8601String(),
        ];
    }
}

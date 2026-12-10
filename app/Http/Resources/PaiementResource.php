<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaiementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'montant' => (float) $this->montant,
            'methode' => $this->methode,
            'statut' => $this->statut?->value,
            'est_simule' => $this->est_simule,
            'reference_transaction' => $this->reference_transaction,
            'date_paiement' => $this->date_paiement?->toIso8601String(),
        ];
    }
}

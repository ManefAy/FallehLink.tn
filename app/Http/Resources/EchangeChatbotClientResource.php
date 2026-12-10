<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EchangeChatbotClientResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_id' => $this->client_id,
            'question_client' => $this->question_client,
            'intention_detectee' => $this->intention_detectee?->value,
            'reponse_ia' => $this->reponse_ia,
            'statut' => $this->statut?->value,
            'date_echange' => $this->date_echange?->toIso8601String(),
        ];
    }
}

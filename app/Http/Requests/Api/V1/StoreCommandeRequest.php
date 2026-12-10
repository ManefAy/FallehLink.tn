<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\ModeRecuperation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCommandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isClient() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isLivraison = $this->input('mode_recuperation') === ModeRecuperation::Livraison->value;

        return [
            'mode_recuperation' => ['required', Rule::enum(ModeRecuperation::class)],
            'zone_livraison_id' => [
                Rule::requiredIf($isLivraison),
                'nullable',
                'integer',
                Rule::exists('zones_livraison', 'id')->where('est_active', true),
            ],
            'adresse_livraison' => ['nullable', 'string', 'max:255'],
            'methode_paiement' => ['sometimes', 'string', 'max:60'],
        ];
    }
}

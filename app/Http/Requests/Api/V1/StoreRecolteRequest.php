<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRecolteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAgriculteur() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'produit_id' => ['required', 'integer', Rule::exists('articles_vendables', 'id')],
            'date_recolte' => ['required', 'date'],
            'date_peremption' => ['nullable', 'date', 'after_or_equal:date_recolte'],
            'quantite_recoltee' => ['required', 'numeric', 'min:0.01'],
            'quantite_restante' => ['sometimes', 'numeric', 'min:0', 'lte:quantite_recoltee'],
            'unite' => ['required', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\TypeArticle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->estVerifie() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isProduit = $this->input('type') === TypeArticle::Produit->value;
        $isPanier = $this->input('type') === TypeArticle::PanierSaisonnier->value;

        return [
            'type' => ['required', Rule::enum(TypeArticle::class)],
            'categorie_id' => [
                Rule::requiredIf($isProduit),
                'nullable',
                'integer',
                Rule::exists('categories', 'id'),
            ],
            'nom' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'prix_unitaire' => ['required', 'numeric', 'min:0.01'],
            'unite' => ['required', 'string', 'max:40'],
            'stock_disponible' => ['required', 'numeric', 'min:0'],
            'image_url' => ['nullable', 'url', 'max:500'],
            'est_actif' => ['sometimes', 'boolean'],
            'origine_region' => [Rule::requiredIf($isProduit), 'nullable', 'string', 'max:100'],
            'est_perissable' => ['sometimes', 'boolean'],
            'saison' => [Rule::requiredIf($isPanier), 'nullable', 'string', 'max:60'],
            'date_debut_disponibilite' => [Rule::requiredIf($isPanier), 'nullable', 'date'],
            'date_fin_disponibilite' => [Rule::requiredIf($isPanier), 'nullable', 'date', 'after_or_equal:date_debut_disponibilite'],
            'produits_inclus' => [Rule::requiredIf($isPanier), 'array', 'min:1'],
            'produits_inclus.*.produit_id' => ['required', 'integer', Rule::exists('articles_vendables', 'id')],
            'produits_inclus.*.quantite_incluse' => ['required', 'numeric', 'min:0.01'],
        ];
    }
}

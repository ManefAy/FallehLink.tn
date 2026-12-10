<?php

namespace Database\Factories;

use App\Enums\TypeArticle;
use App\Models\ArticleVendable;
use App\Models\Categorie;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ArticleVendable>
 */
class ArticleVendableFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'agriculteur_id' => User::factory()->agriculteur(),
            'categorie_id' => Categorie::factory(),
            'type' => TypeArticle::Produit,
            'nom' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'prix_unitaire' => fake()->randomFloat(2, 3, 45),
            'unite' => fake()->randomElement(['kg', 'litre', 'panier']),
            'stock_disponible' => 50,
            'image_url' => null,
            'est_actif' => true,
            'date_publication' => now(),
            'origine_region' => fake()->randomElement(['Sfax', 'Nabeul', 'Sousse', 'Kairouan']),
            'est_perissable' => true,
            'saison' => null,
            'date_debut_disponibilite' => null,
            'date_fin_disponibilite' => null,
        ];
    }

    public function panierSaisonnier(): static
    {
        return $this->state(fn (array $attributes): array => [
            'categorie_id' => null,
            'type' => TypeArticle::PanierSaisonnier,
            'unite' => 'panier',
            'origine_region' => null,
            'est_perissable' => false,
            'saison' => 'Automne',
            'date_debut_disponibilite' => now()->toDateString(),
            'date_fin_disponibilite' => now()->addDays(30)->toDateString(),
        ]);
    }
}

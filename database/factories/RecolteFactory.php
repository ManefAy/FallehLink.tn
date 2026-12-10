<?php

namespace Database\Factories;

use App\Models\ArticleVendable;
use App\Models\Recolte;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Recolte>
 */
class RecolteFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'produit_id' => ArticleVendable::factory(),
            'date_recolte' => now()->toDateString(),
            'date_peremption' => now()->addDays(7)->toDateString(),
            'quantite_recoltee' => 100,
            'quantite_restante' => 100,
            'quantite_invendue' => 0,
            'unite' => 'kg',
            'notes' => fake()->sentence(),
        ];
    }
}

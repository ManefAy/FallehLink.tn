<?php

namespace Database\Factories;

use App\Models\ZoneLivraison;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ZoneLivraison>
 */
class ZoneLivraisonFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $gouvernorat = fake()->randomElement(['Sfax', 'Tunis', 'Sousse', 'Nabeul']);

        return [
            'nom_zone' => $gouvernorat.' — Centre',
            'gouvernorat' => $gouvernorat,
            'frais_client' => 5.00,
            'cout_estime' => 4.00,
            'delai_estime_jours' => 1,
            'est_active' => true,
        ];
    }
}

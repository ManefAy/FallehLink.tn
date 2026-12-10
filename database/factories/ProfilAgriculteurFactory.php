<?php

namespace Database\Factories;

use App\Enums\StatutVerification;
use App\Models\ProfilAgriculteur;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProfilAgriculteur>
 */
class ProfilAgriculteurFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $gouvernorat = fake()->randomElement(['Sfax', 'Sousse', 'Nabeul', 'Kairouan', 'Béja']);

        return [
            'agriculteur_id' => User::factory()->agriculteur(),
            'nom_exploitation' => 'Domaine '.fake()->lastName(),
            'gouvernorat' => $gouvernorat,
            'delegation' => $gouvernorat.' Centre',
            'adresse_exploitation' => fake()->streetAddress(),
            'description' => fake()->sentence(10),
            'statut_verification' => StatutVerification::EnAttente,
            'badge_verifie' => false,
            'date_verification' => null,
        ];
    }

    public function verifie(): static
    {
        return $this->state(fn (array $attributes): array => [
            'statut_verification' => StatutVerification::Verifie,
            'badge_verifie' => true,
            'date_verification' => now(),
        ]);
    }
}

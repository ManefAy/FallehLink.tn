<?php

namespace Database\Factories;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $nom = fake()->lastName();
        $prenom = fake()->firstName();

        return [
            'name' => "{$prenom} {$nom}",
            'nom' => $nom,
            'prenom' => $prenom,
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'telephone' => '+216 '.fake()->numerify('## ### ###'),
            'gouvernorat' => fake()->randomElement(['Sfax', 'Sousse', 'Nabeul', 'Tunis', 'Kairouan']),
            'role' => UserRole::Client,
            'actif' => true,
            'adresse_par_defaut' => fake()->streetAddress(),
            'date_inscription' => now(),
            'remember_token' => Str::random(10),
        ];
    }

    public function client(): static
    {
        return $this->state(fn (array $attributes): array => [
            'role' => UserRole::Client,
        ]);
    }

    public function agriculteur(): static
    {
        return $this->state(fn (array $attributes): array => [
            'role' => UserRole::Agriculteur,
            'adresse_par_defaut' => null,
        ]);
    }

    public function administrateur(): static
    {
        return $this->state(fn (array $attributes): array => [
            'role' => UserRole::Administrateur,
            'adresse_par_defaut' => null,
        ]);
    }
}

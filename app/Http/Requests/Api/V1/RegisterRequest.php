<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'telephone' => ['nullable', 'string', 'max:30'],
            'gouvernorat' => ['required', 'string', 'max:100'],
            'role' => ['required', Rule::in([UserRole::Client->value, UserRole::Agriculteur->value])],
            'adresse_par_defaut' => ['nullable', 'string', 'max:255'],
            'nom_exploitation' => [
                'string',
                'max:255',
                Rule::requiredIf(fn (): bool => $this->input('role') === UserRole::Agriculteur->value),
            ],
            'delegation' => [
                'string',
                'max:100',
                Rule::requiredIf(fn (): bool => $this->input('role') === UserRole::Agriculteur->value),
            ],
            'adresse_exploitation' => [
                'string',
                'max:255',
                Rule::requiredIf(fn (): bool => $this->input('role') === UserRole::Agriculteur->value),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }
}

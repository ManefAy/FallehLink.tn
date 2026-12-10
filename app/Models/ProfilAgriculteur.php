<?php

namespace App\Models;

use App\Enums\StatutVerification;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'agriculteur_id',
    'nom_exploitation',
    'gouvernorat',
    'delegation',
    'adresse_exploitation',
    'description',
    'statut_verification',
    'badge_verifie',
    'date_verification',
])]
class ProfilAgriculteur extends Model
{
    use HasFactory;

    protected $table = 'profils_agriculteurs';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'statut_verification' => StatutVerification::class,
            'badge_verifie' => 'boolean',
            'date_verification' => 'datetime',
        ];
    }

    public function peutPublier(): bool
    {
        return $this->statut_verification === StatutVerification::Verifie
            && $this->badge_verifie === true;
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }
}

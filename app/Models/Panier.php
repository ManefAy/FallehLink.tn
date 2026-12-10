<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'client_id',
    'agriculteur_id',
    'date_mise_a_jour',
])]
class Panier extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_mise_a_jour' => 'datetime',
        ];
    }

    public function verifierUniciteAgriculteur(int $agriculteurId): bool
    {
        if ($this->agriculteur_id === null) {
            return true;
        }

        return (int) $this->agriculteur_id === $agriculteurId;
    }

    public function vider(): void
    {
        $this->lignes()->delete();
        $this->update([
            'agriculteur_id' => null,
            'date_mise_a_jour' => now(),
        ]);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function agriculteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'agriculteur_id');
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(LignePanier::class, 'panier_id');
    }
}
